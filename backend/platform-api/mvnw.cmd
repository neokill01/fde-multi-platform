@echo off
setlocal
set "MAVEN_VERSION=3.9.9"
if not defined MAVEN_USER_HOME set "MAVEN_USER_HOME=%USERPROFILE%\.m2"
set "MAVEN_BASE=%MAVEN_USER_HOME%\wrapper\dists\apache-maven-%MAVEN_VERSION%"
if not exist "%MAVEN_BASE%\bin\mvn.cmd" (
  powershell -NoProfile -ExecutionPolicy Bypass -Command "$ErrorActionPreference='Stop'; $dir=Split-Path $env:MAVEN_BASE; New-Item -ItemType Directory -Force $dir | Out-Null; $zip=Join-Path $env:TEMP ([guid]::NewGuid().ToString()+'.zip'); Invoke-WebRequest 'https://repo.maven.apache.org/maven2/org/apache/maven/apache-maven/3.9.9/apache-maven-3.9.9-bin.zip' -OutFile $zip; Expand-Archive $zip $dir; Remove-Item $zip"
  if errorlevel 1 exit /b 1
)
call "%MAVEN_BASE%\bin\mvn.cmd" %*
exit /b %ERRORLEVEL%
