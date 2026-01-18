#!/bin/bash

REPO_NAME="fmohammed-1b290gd25-b0lc-42ed-720d-699800a3e3"
GITHUB_USER="Faraazrehan2002"

echo "=========================================="
echo "GitHub Repository Setup"
echo "=========================================="
echo ""
echo "Repository name: $REPO_NAME"
echo "GitHub user: $GITHUB_USER"
echo ""
echo "STEP 1: Create the repository on GitHub"
echo "----------------------------------------"
echo "1. Go to: https://github.com/new"
echo "2. Repository name: $REPO_NAME"
echo "3. Choose Public or Private"
echo "4. DO NOT check 'Add a README file'"
echo "5. DO NOT check 'Add .gitignore'"
echo "6. DO NOT check 'Choose a license'"
echo "7. Click 'Create repository'"
echo ""
echo "Press ENTER after you've created the repository on GitHub..."
read

echo ""
echo "STEP 2: Pushing code to GitHub..."
echo "----------------------------------------"

# Check if git is initialized
if [ ! -d .git ]; then
  echo "Initializing git repository..."
  git init
fi

# Add all files
echo "Adding all files..."
git add .

# Commit
echo "Committing changes..."
git commit -m "first commit" || echo "No changes to commit"

# Set main branch
echo "Setting branch to main..."
git branch -M main

# Remove existing remote if it exists
git remote remove origin 2>/dev/null || true

# Add remote
echo "Adding remote origin..."
git remote add origin https://github.com/${GITHUB_USER}/${REPO_NAME}.git

# Push
echo "Pushing to GitHub..."
git push -u origin main

echo ""
echo "=========================================="
echo "✅ Done! Your code has been pushed to GitHub"
echo "=========================================="
echo ""
echo "Repository URL: https://github.com/${GITHUB_USER}/${REPO_NAME}"
