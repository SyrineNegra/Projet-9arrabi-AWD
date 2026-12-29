FROM node:20-alpine
WORKDIR /app

COPY package*.json ./
RUN npm ci --omit=dev

RUN apk add --no-cache python3 py3-pip \
    && python3 -m venv /opt/venv
COPY moderation-service/requirements.txt /tmp/requirements.txt
RUN /opt/venv/bin/pip install --no-cache-dir -r /tmp/requirements.txt gunicorn

COPY . .
COPY start.sh /start.sh
RUN chmod +x /start.sh

EXPOSE 8199 5001
CMD ["/start.sh"]