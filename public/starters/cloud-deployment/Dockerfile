FROM python:3.12-slim
WORKDIR /app
RUN useradd --create-home appuser
COPY --chown=appuser:appuser app.py ./
USER appuser
ENV PORT=8080
EXPOSE 8080
CMD ["python","app.py"]
