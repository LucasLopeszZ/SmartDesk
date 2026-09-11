FROM python:3.12-slim
WORKDIR /app
COPY backend/requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt
COPY backend/app ./backend/app
COPY backend/run.py backend/seed.py ./backend/
COPY frontend ./frontend
RUN useradd --create-home smartdesk && mkdir -p /app/data && chown -R smartdesk:smartdesk /app
USER smartdesk
ENV PORT=3000
EXPOSE 3000
CMD ["sh", "-c", "exec gunicorn --chdir backend --workers 1 --threads 20 --bind 0.0.0.0:$PORT run:app"]
