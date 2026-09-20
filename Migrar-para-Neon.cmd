@echo off
cd /d "%~dp0"
echo SmartDesk - Transferencia do banco local para Neon
echo Feche o servidor local e evite usar o site durante a transferencia.
echo A conexao sera solicitada sem aparecer na tela.
".venv\Scripts\python.exe" -B backend\migrate_to_neon.py --apply
pause
