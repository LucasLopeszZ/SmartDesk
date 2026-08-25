FROM python:3.12-slim

WORKDIR /app

COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt \
    && pip install --no-cache-dir gunicorn eventlet

COPY app ./app
COPY run.py seed.py ./
RUN mkdir -p /app/data

ENV FLASK_ENV=production
EXPOSE 3000

# eventlet é o worker que faz o WebSocket funcionar com gunicorn em produção
CMD ["gunicorn", "--worker-class", "eventlet", "-w", "1", "--bind", "0.0.0.0:3000", "run:app"]
