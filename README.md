# clb-football

## Structure

- **api/**: Node.js backend
  - `src/auth/`: OAuth2 + JWT
  - `src/routes/`: REST API for 4 modules
  - `src/services/`: Sheets service + cache
  - `src/index.js`: Entry point
  - `secrets/`: Service account key (gitignored)
  - `.env`: Environment variables (gitignored)
  - `package.json`: Node.js dependencies
- **web/**: Angular frontend
  - `src/app/auth/`, `finance/`, `attendance/`, `stats/`, `lineup/`
- **openshift/**: YAML deployment files
- **.gitignore**: Ignore sensitive and build files

## Notes
- Replace placeholder files as needed.
- Add your own implementation for each module.
