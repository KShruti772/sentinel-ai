Set-Location -Path 'd:\Belagavi\backend'
& '.\venv\Scripts\Activate.ps1'
python -c "import sys; sys.path.insert(0, r'd:\Belagavi\backend'); import app.main as main; print('imported app.main'); print('model', main.ai_service.model is not None); print('video_capture', main.video_capture is not None)"
