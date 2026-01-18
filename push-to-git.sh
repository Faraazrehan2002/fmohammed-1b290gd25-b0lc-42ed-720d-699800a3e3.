#!/bin/bash
cd /Users/faraazrehan07/Projects/taskmgmt-rbac

# Initialize git if not already initialized
if [ ! -d .git ]; then
  git init
fi

# Add all files
git add .

# Commit changes
git commit -m "first commit"

# Set main branch
git branch -M main

# Remove existing remote if it exists
git remote remove origin 2>/dev/null || true

# Add remote (fixed the double dot typo)
git remote add origin https://github.com/Faraazrehan2002/fmohammed-1b290gd25-b0lc-42ed-720d-699800a3e3.git

# Push to GitHub
git push -u origin main
