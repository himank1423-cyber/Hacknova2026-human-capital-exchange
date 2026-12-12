# Human Capital Exchange · Nimbus Retail

A small, runnable internal talent discovery MVP. All included employee profiles are fictional.

## Run locally

First install Python 3.10 or newer from [python.org](https://www.python.org/downloads/windows/). During setup, enable **Add python.exe to PATH** and the Python Launcher. Open a new terminal after installation. In Command Prompt, check that Python is available:

```powershell
py --version
```

Then run these commands from the project folder (`C:\Users\HP\Documents\ChatGPT\New project`), not from `C:\Users\HP`:

```cmd
cd /d "C:\Users\HP\Documents\ChatGPT\New project"
py -m venv .venv
.venv\Scripts\python.exe -m pip install -r requirements.txt
.venv\Scripts\python.exe -m uvicorn backend.main:app --reload
```

If `py --version` is not recognized, Python or its launcher is not installed or was not added to PATH; rerun the Python installer with the launcher and PATH options enabled, then open a new terminal.

In a second Command Prompt window, open the zero-build frontend:

```cmd
cd /d "C:\Users\HP\Documents\ChatGPT\New project"
start frontend\index.html
```

The page calls the API at `http://127.0.0.1:8000`; interactive staffing and profiles need the API running. The API docs are at `http://127.0.0.1:8000/docs`.

## Verify the Nimbus demo

```powershell
.venv\Scripts\python.exe -m backend.test_engine
```

The check expects 60 fictional employees, three direct internal role matches (including hidden talent Priya Nair), one Data Engineering contractor recommendation, and 75% internal fill / 33% hidden talent rates. HIRE is highlighted as the fastest direct coverage; TRAIN (Liam Chen) and MOVE (Devon Brooks) remain visible alternatives. Assignments always need human approval.

Optional `.json` and `.csv` employee exports placed in `sample-data/human-capital-exchange/` are loaded at API startup. Without that directory, the fictional demo dataset is used.

