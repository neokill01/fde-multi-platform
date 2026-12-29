import { spawn, spawnSync } from 'node:child_process'
import { existsSync, mkdirSync, readFileSync, writeFileSync, chmodSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { createInterface } from 'node:readline'
import { Writable } from 'node:stream'
import { createServer } from 'node:net'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '../..')
const state = join(root, '.fde-dev')
const windows = process.platform === 'win32'
const children = []
let stopping = false
const fail = (message) => { throw new Error(message) }
const run = (file, args, options = {}) => spawnSync(file, args, { cwd: root, encoding: 'utf8', ...options })
const ok = (result) => result.status === 0
const delay = (ms) => new Promise((done) => setTimeout(done, ms))

function stop() {
  if (stopping) return
  stopping = true
  for (const child of children) {
    if (!child.pid) continue
    try {
      if (windows) run('taskkill', ['/PID', String(child.pid), '/T', '/F'])
      else process.kill(-child.pid, 'SIGTERM')
    } catch { /* already stopped */ }
  }
}
process.on('SIGINT', () => { stop(); process.exit(0) })
process.on('SIGTERM', () => { stop(); process.exit(0) })
process.on('exit', stop)

async function ask(prompt, secret = false) {
  if (!process.stdin.isTTY) fail('请在交互式窗口中运行启动文件。')
  let muted = false
  const output = new Writable({ write(chunk, encoding, done) {
    if (!muted) process.stdout.write(chunk, encoding)
    done()
  } })
  const rl = createInterface({ input: process.stdin, output, terminal: true })
  process.stdout.write(prompt)
  muted = secret
  const answer = await new Promise((done) => rl.question('', done))
  muted = false
  rl.close()
  if (secret) console.log()
  return answer
}

function findPsql() {
  const candidates = ['psql',
    ...(windows ? ['C:/Program Files/PostgreSQL/16/bin/psql.exe', 'C:/Program Files/PostgreSQL/17/bin/psql.exe'] :
      ['/Library/PostgreSQL/16/bin/psql', '/Library/PostgreSQL/17/bin/psql',
       '/opt/homebrew/opt/postgresql@16/bin/psql', '/usr/local/opt/postgresql@16/bin/psql'])]
  return candidates.find((candidate) => ok(run(candidate, ['--version'])))
}

function npmCli() {
  const bin = dirname(process.execPath)
  return [process.env.npm_execpath, join(bin, 'node_modules/npm/bin/npm-cli.js'),
    join(bin, '../lib/node_modules/npm/bin/npm-cli.js')].find((p) => p && existsSync(p))
}

function launch(file, args, options) {
  const child = spawn(file, args, { cwd: root, stdio: 'inherit', detached: !windows, ...options })
  children.push(child)
  child.on('error', (error) => { console.error(error.message); stop(); process.exitCode = 1 })
  child.on('exit', (code) => {
    if (!stopping) {
      console.error('开发服务已退出，请查看上方日志。', code ?? '')
      stop()
      process.exitCode = 1
    }
  })
  return child
}

async function portFree(port) {
  return new Promise((done) => {
    const server = createServer()
    server.once('error', () => done(false))
    server.listen(port, '127.0.0.1', () => server.close(() => done(true)))
  })
}

async function waitFor(url, seconds) {
  for (let i = 0; i < seconds && !stopping; i++) {
    try { if ((await fetch(url, { signal: AbortSignal.timeout(1500) })).ok) return } catch { /* starting */ }
    await delay(1000)
  }
  fail('服务启动超时，请查看上方日志。')
}

async function main() {
  console.log('FDE 本地开发环境启动')
  if (process.version !== 'v24.23.0') fail('请先安装 Node.js 24.23.0：https://nodejs.org/en/download/')
  const java = run('java', ['-version'])
  if (!ok(java) || !/version "21[."]/.test(java.stderr + java.stdout))
    fail('请先安装 JDK 21，并确保 java 可用：https://adoptium.net/temurin/releases/?version=21')
  const psql = findPsql()
  if (!psql) fail('请先安装并启动 PostgreSQL 16：https://www.postgresql.org/download/')
  mkdirSync(state, { recursive: true, mode: 0o700 })
  const configFile = join(state, 'config.json')
  let config
  if (existsSync(configFile)) config = JSON.parse(readFileSync(configFile, 'utf8'))
  else {
    console.log('首次设置本机 PostgreSQL。使用有创建数据库权限的本地账号。')
    const user = (await ask('数据库账号 [postgres]：')).trim() || 'postgres'
    const port = (await ask('数据库端口 [5432]：')).trim() || '5432'
    if (!/^\d{1,5}$/.test(port) || +port < 1 || +port > 65535) fail('端口无效。')
    const password = await ask('数据库密码（输入不显示）：', true)
    config = { user, port, password }
  }
  const pgEnv = { ...process.env, PGPASSWORD: config.password, PGCONNECT_TIMEOUT: '5' }
  const pg = (args) => run(psql, ['-h', '127.0.0.1', '-p', config.port, '-U', config.user, '-d', 'postgres', '-X', '-w', '-v', 'ON_ERROR_STOP=1', ...args], { env: pgEnv })
  const check = pg(['-At', '-c', "SELECT 1 FROM pg_database WHERE datname = 'platform_fde_dev'"])
  if (!ok(check)) fail('无法连接本地 PostgreSQL。请检查服务、账号和密码。若已保存错误配置，请删除 .fde-dev/config.json 后重试。')
  if (check.stdout.trim() !== '1' && !ok(pg(['-c', 'CREATE DATABASE platform_fde_dev'])))
    fail('无法创建演示数据库，请检查账号的建库权限。')
  if (!existsSync(configFile)) {
    writeFileSync(configFile, JSON.stringify(config, null, 2), { mode: 0o600 })
    if (!windows) chmodSync(configFile, 0o600)
  }
  for (const port of [8080, 5173]) if (!(await portFree(port)))
    fail('端口 ' + port + ' 已被占用。请先关闭已有的开发服务。')
  const toolDir = join(state, 'tools')
  const pnpm = join(toolDir, 'node_modules/pnpm/bin/pnpm.cjs')
  if (!existsSync(pnpm)) {
    const npm = npmCli()
    if (!npm) fail('未找到 Node.js 自带的 npm，请重新安装 Node.js。')
    console.log('准备 pnpm 10.11.0…')
    const install = run(process.execPath, [npm, 'install', '--prefix', toolDir, '--no-save', '--no-package-lock', 'pnpm@10.11.0'], { stdio: 'inherit' })
    if (!ok(install)) fail('pnpm 安装失败，请检查网络。')
  }
  console.log('检查并安装工作区依赖…')
  if (!ok(run(process.execPath, [pnpm, 'install', '--frozen-lockfile'], { stdio: 'inherit' })))
    fail('依赖安装失败，请检查网络和上方日志。')
  const env = { ...process.env, SPRING_PROFILES_ACTIVE: 'local', API_PORT: '8080',
    VITE_API_BASE: '', POSTGRES_PASSWORD: config.password, DATABASE_USER: config.user,
    DATABASE_URL: 'jdbc:postgresql://127.0.0.1:' + config.port + '/platform_fde_dev' }
  console.log('启动后端并准备演示数据…')
  if (windows) launch('cmd.exe', ['/d', '/c', 'mvnw.cmd spring-boot:run -Dspring-boot.run.profiles=local'], { cwd: join(root, 'backend/platform-api'), env })
  else launch('./mvnw', ['spring-boot:run', '-Dspring-boot.run.profiles=local'], { cwd: join(root, 'backend/platform-api'), env })
  await waitFor('http://127.0.0.1:8080/api/v1/health', 180)
  launch(process.execPath, [pnpm, 'dev:admin'], { env })
  await waitFor('http://127.0.0.1:5173', 60)
  console.log('已启动 http://localhost:5173 。保持此窗口打开，按 Ctrl+C 停止。')
  const opener = windows ? ['cmd.exe', ['/d', '/c', 'start', '', 'http://localhost:5173']] :
    ['open', ['http://localhost:5173']]
  if (process.platform === 'darwin' || windows) run(opener[0], opener[1])
}

main().catch((error) => { console.error('启动失败：' + error.message); stop(); process.exitCode = 1 })
