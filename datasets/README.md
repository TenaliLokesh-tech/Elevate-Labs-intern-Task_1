# Datasets and External Data Sources

## Overview
Elevate Labs uses the ElevenLabs API to generate AI-powered speech from user-provided text.

## Data Sources

### 1. User Input
- Text submitted by users for speech generation.
- Selected voice and language settings.
- Voice generation configuration.

### 2. ElevenLabs API
- Voice information retrieved through the ElevenLabs API.
- AI-generated speech returned as audio data.
- Multilingual text-to-speech processing.

## Dataset Availability
This project does not use a separately downloaded or locally stored training dataset. Voice generation is handled by the external ElevenLabs service.

## Data Privacy
- API credentials are stored securely in backend environment variables.
- No API keys are exposed in frontend code.
- User-generated audio is handled by the application.