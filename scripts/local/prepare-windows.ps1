param(
  [ValidateSet('Check','InstallGit','InstallDocker','OpenDocker','Start','Stop')]
  [string]$Action = 'Check',
  [switch]$AcceptAgreements
)
$ErrorActionPreference = 'Stop'
Set-Location (Resolve-Path (Join-Path $PSScriptRoot '../..'))
$gitDir = Join-Path $env:ProgramFiles 'Git\cmd'
if (Test-Path $gitDir) { $env:PATH = "$gitDir;$env:PATH" }
$dockerDir = Join-Path $env:ProgramFiles 'Docker\Docker\resources\bin'
if (Test-Path $dockerDir) { $env:PATH = "$dockerDir;$env:PATH" }

function Install-LocalPackage([string]$PackageId) {
  if (-not (Get-Command winget -ErrorAction SilentlyContinue)) {
    throw '未找到 winget。请通过组织允许的方式安装 App Installer，或打开软件官网安装。'
  }
  $arguments = @('install','--id',$PackageId,'--exact','--source','winget')
  if ($AcceptAgreements) { $arguments += @('--accept-package-agreements','--accept-source-agreements') }
  & winget @arguments
  if ($LASTEXITCODE -ne 0) { throw "安装失败，退出码 $LASTEXITCODE" }
}
switch ($Action) {
  'Check' {
    Write-Host "系统 $([Environment]::OSVersion.Version) / $env:PROCESSOR_ARCHITECTURE"
    if (Get-Command git -ErrorAction SilentlyContinue) { git --version } else { Write-Host 'Git 未就绪' }
    if (-not (Get-Command docker -ErrorAction SilentlyContinue)) { throw 'Docker 未安装或不在 PATH 中。' }
    docker info *> $null
    if ($LASTEXITCODE -ne 0) { throw 'Docker Desktop 未运行或不可用。' }
    docker compose version
    if ($LASTEXITCODE -ne 0) { throw 'Docker Compose 不可用。' }
  }
  'InstallGit' { Install-LocalPackage 'Git.Git' }
  'InstallDocker' {
    Install-LocalPackage 'Docker.DockerDesktop'
    Write-Host '请按系统提示完成 WSL 2、管理员授权及必要的重启。'
  }
  'Start' {
    docker info *> $null
    if ($LASTEXITCODE -ne 0) { throw '请先启动 Docker Desktop。' }
    docker compose -f infra/development/compose.yml up --build -d --wait --wait-timeout 300
    if ($LASTEXITCODE -ne 0) { throw '容器启动失败，请查看上方日志。' }
    Start-Process 'http://localhost:5173'
  }
  'Stop' {
    docker compose -f infra/development/compose.yml stop
    if ($LASTEXITCODE -ne 0) { throw '停止失败。' }
  }
  'OpenDocker' {
    $app = Join-Path $env:ProgramFiles 'Docker\Docker\Docker Desktop.exe'
    if (-not (Test-Path $app)) { throw '未找到 Docker Desktop。' }
    Start-Process $app
    Write-Host '请完成首次使用条款和系统授权后重新检查。'
  }
}
