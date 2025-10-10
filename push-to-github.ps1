# Script to push new SurakshaNetra code to GitHub
# This will replace the old version with the new deployment-ready version

Write-Host "========================================" -ForegroundColor Cyan
Write-Host "SurakshaNetra - GitHub Push Script" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan

# Check if git is installed
if (-not (Get-Command git -ErrorAction SilentlyContinue)) {
    Write-Host "Error: Git is not installed!" -ForegroundColor Red
    Write-Host "Please install Git from https://git-scm.com/download/win"
    exit 1
}

Write-Host "`nCurrent repository: https://github.com/jyotipandey00/SurakshaNetra.git" -ForegroundColor Green

# Check current branch
$currentBranch = git rev-parse --abbrev-ref HEAD
Write-Host "Current branch: $currentBranch" -ForegroundColor Yellow

# Warning message
Write-Host "`n⚠️  WARNING ⚠️" -ForegroundColor Red
Write-Host "This will replace ALL code in your GitHub repository with the new version." -ForegroundColor Yellow
Write-Host "The old code will be backed up in a branch called 'backup-old-version'" -ForegroundColor Yellow
$confirm = Read-Host "`nDo you want to continue? (yes/no)"

if ($confirm -ne "yes") {
    Write-Host "Operation cancelled." -ForegroundColor Yellow
    exit 0
}

# Step 1: Fetch latest changes
Write-Host "`n[1/7] Fetching latest changes from GitHub..." -ForegroundColor Cyan
try {
    git fetch origin
    Write-Host "✓ Fetch complete" -ForegroundColor Green
} catch {
    Write-Host "✗ Failed to fetch. Please check your internet connection." -ForegroundColor Red
    exit 1
}

# Step 2: Create backup branch of old code
Write-Host "`n[2/7] Creating backup branch of old code..." -ForegroundColor Cyan
try {
    # Try to create backup from remote main
    git branch backup-old-version origin/main 2>$null
    if ($LASTEXITCODE -eq 0) {
        Write-Host "✓ Backup branch 'backup-old-version' created" -ForegroundColor Green
    } else {
        Write-Host "Note: Backup branch may already exist or remote is empty" -ForegroundColor Yellow
    }
} catch {
    Write-Host "Note: Could not create backup (remote may be empty)" -ForegroundColor Yellow
}

# Step 3: Check git status
Write-Host "`n[3/7] Checking repository status..." -ForegroundColor Cyan
git status --short

# Step 4: Stage all files
Write-Host "`n[4/7] Staging all new files..." -ForegroundColor Cyan
git add -A
Write-Host "✓ All files staged" -ForegroundColor Green

# Step 5: Commit changes
Write-Host "`n[5/7] Committing changes..." -ForegroundColor Cyan
$commitMessage = "Deploy: Complete SurakshaNetra v2.1.0 with deployment configurations

- Added Docker support (docker-compose.yml, Dockerfiles)
- Added deployment configs for Render, Railway, Vercel, Heroku
- Added deployment scripts (deploy.ps1, deploy.sh)
- Added comprehensive documentation (DEPLOYMENT.md, QUICK_START.md, HOSTING_PLATFORMS.md)
- Updated backend and frontend with latest features
- Added production environment templates
- Added Nginx configuration for production
- Ready for one-click deployment on multiple platforms"

git commit -m "$commitMessage"
if ($LASTEXITCODE -eq 0) {
    Write-Host "✓ Changes committed" -ForegroundColor Green
} else {
    Write-Host "Note: No changes to commit or already committed" -ForegroundColor Yellow
}

# Step 6: Push backup branch (if exists)
Write-Host "`n[6/7] Pushing backup branch to GitHub..." -ForegroundColor Cyan
try {
    git push origin backup-old-version 2>$null
    if ($LASTEXITCODE -eq 0) {
        Write-Host "✓ Backup branch pushed to GitHub" -ForegroundColor Green
    } else {
        Write-Host "Note: Backup branch not pushed (may already exist)" -ForegroundColor Yellow
    }
} catch {
    Write-Host "Note: Backup branch not pushed" -ForegroundColor Yellow
}

# Step 7: Push new code to main
Write-Host "`n[7/7] Pushing new code to main branch..." -ForegroundColor Cyan
Write-Host "This will replace the old code on GitHub..." -ForegroundColor Yellow

$pushConfirm = Read-Host "Push to GitHub now? (yes/no)"
if ($pushConfirm -ne "yes") {
    Write-Host "Push cancelled. Your local changes are committed but not pushed." -ForegroundColor Yellow
    Write-Host "Run 'git push origin main --force' when ready to push." -ForegroundColor Yellow
    exit 0
}

# Force push to replace old code
git push origin main --force

if ($LASTEXITCODE -eq 0) {
    Write-Host "`n========================================" -ForegroundColor Green
    Write-Host "✓ SUCCESS! Code pushed to GitHub" -ForegroundColor Green
    Write-Host "========================================" -ForegroundColor Green
    Write-Host "`nRepository: https://github.com/jyotipandey00/SurakshaNetra" -ForegroundColor Cyan
    Write-Host "Backup branch: backup-old-version" -ForegroundColor Yellow
    Write-Host "`nNext Steps:" -ForegroundColor Cyan
    Write-Host "1. Visit your GitHub repository to verify" -ForegroundColor White
    Write-Host "2. Deploy using Render.com or Railway.app" -ForegroundColor White
    Write-Host "3. Follow QUICK_START.md or HOSTING_PLATFORMS.md" -ForegroundColor White
} else {
    Write-Host "`n✗ Push failed!" -ForegroundColor Red
    Write-Host "This might be due to:" -ForegroundColor Yellow
    Write-Host "- Authentication issues (check your GitHub credentials)" -ForegroundColor Yellow
    Write-Host "- Network connectivity" -ForegroundColor Yellow
    Write-Host "- Repository permissions" -ForegroundColor Yellow
    Write-Host "`nTry running: git push origin main --force" -ForegroundColor Yellow
}
