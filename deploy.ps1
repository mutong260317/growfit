param(
  [string]$Message = "chore: 更新轻练 GrowFit 训练计划"
)

$ErrorActionPreference = "Stop"
Set-Location $PSScriptRoot

python .\build_standalone.py
if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }

git add -A
$status = git status --porcelain
if (-not $status) {
  Write-Output "没有需要提交的改动。"
  exit 0
}

git commit -m $Message
git push
Write-Output "已推送至 GitHub Pages，约 30-60 秒后生效！"
