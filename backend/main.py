import base64
import uuid
from datetime import datetime
from typing import Optional, List
from fastapi import FastAPI, HTTPException
from fastapi.responses import FileResponse
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
import requests
from PIL import Image, ImageDraw, ImageFont, ImageEnhance
import aiofiles
from pathlib import Path
import re
from gigachat import GigaChat
import sys
import io
import asyncio
import os

# Фикс кодировки вывода (для Windows/Linux)
sys.stdout = io.TextIOWrapper(sys.stdout.buffer, encoding='utf-8')
sys.stderr = io.TextIOWrapper(sys.stderr.buffer, encoding='utf-8')

# === Настройки ===
SD_WEBUI_URL = os.getenv('SD_WEBUI_URL')
GIGACHAT_CREDENTIALS = os.getenv('GIGACHAT_API_KEY')

OUTPUT_DIR = Path("generated_images")
RESULT_DIR = Path("result_files")

for directory in [OUTPUT_DIR, RESULT_DIR]:
    directory.mkdir(parents=True, exist_ok=True)

# === Инициализация FastAPI ===
app = FastAPI(title="Image + Slogan Generator API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# === Конфигурации ===
CFG_MAPPING = {
    "high": 13.0,
    "medium": 8.0,
    "creative": 4.0,
}

# === Модели запросов ===
class GenerateImageRequest(BaseModel):
    prompt: str
    style: str = "photorealistic, detailed, high quality photograph"
    aspect_ratio: str = "1:1"
    count: int = 3
    guidance_level: str = "medium"

class AddTextRequest(BaseModel):
    image_filename: str
    text: str
    position: str = "center"
    font: str = "arial"
    font_size: int = 40

class GenerateSlogansRequest(BaseModel):
    theme: str
    count: int = 1

# === Вспомогательные функции ===
def get_resolution(aspect_ratio: str) -> tuple[int, int]:
    mapping = {"1:1": (512, 512), "16:9": (768, 432), "9:16": (432, 768)}
    return mapping.get(aspect_ratio, (512, 512))

def translate_to_english(text: str) -> str:
    try:
        url = "https://translate.googleapis.com/translate_a/single"
        params = {
            'client': 'gtx',
            'sl': 'auto',
            'tl': 'en',
            'dt': 't',
            'q': text
        }
        r = requests.get(url, params=params, timeout=8)
        if r.status_code != 200:
            return text
        data = r.json()
        return data[0][0][0].strip() if data and data[0] else text
    except Exception as e:
        print(f"Ошибка перевода: {e}")
        return text

# === Генерация изображения (без авторизации) ===
async def generate_image_with_webui(
    prompt: str,
    style: str,
    width: int,
    height: int,
    guidance_level: str = "medium",
    index: int = 1
) -> Optional[Path]:
    try:
        eng = translate_to_english(prompt)
        full_prompt = f"{eng}, {prompt}, {style}"
        cfg_scale = CFG_MAPPING.get(guidance_level.lower(), 7.5)

        payload = {
            "prompt": full_prompt,
            "negative_prompt": "worst quality, low quality, bad anatomy, watermark, signature, text",
            "steps": 30,
            "width": width,
            "height": height,
            "batch_size": 1,
            "cfg_scale": cfg_scale,
        }

        resp = requests.post(
            f"{SD_WEBUI_URL}/sdapi/v1/txt2img",
            json=payload,
            timeout=1300
        )

        if resp.status_code != 200:
            print(f"SD error {resp.status_code}: {resp.text[:300]}")
            return None

        images = resp.json().get("images", [])
        if not images:
            print("⚠️ SD вернул пустой список изображений")
            return None

        img_data = base64.b64decode(images[0])
        ts = datetime.now().strftime("%Y%m%d_%H%M%S")
        safe = re.sub(r'[^a-zA-Z0-9_-]', '_', eng[:35])
        path = OUTPUT_DIR / f"{index}_{safe}_{ts}.png"

        async with aiofiles.open(path, "wb") as f:
            await f.write(img_data)

        return path

    except Exception as e:
        print(f"Ошибка генерации: {e}")
        return None

# === Наложение текста ===
def add_text_to_image(
    image_path: Path,
    text: str,
    position: str = "center",
    font_name: str = "arial",
    font_size: int = 28
) -> Optional[Path]:
    try:
        image = Image.open(image_path).convert("RGBA")
        enhancer = ImageEnhance.Brightness(image)
        image = enhancer.enhance(0.8)

        draw = ImageDraw.Draw(image)
        w, h = image.size

        font_map = {
            "arial": "DejaVuSans.ttf",
            "comic": "ComicNeue-Regular.ttf",
            "impact": "Impact.ttf"
        }
        font_file = font_map.get(font_name.lower(), "DejaVuSans.ttf")

        try:
            font = ImageFont.truetype(font_file, font_size)
        except Exception:
            try:
                font = ImageFont.truetype("arial.ttf", font_size)
            except Exception:
                font = ImageFont.load_default()

        def wrap_text(text, max_width):
            lines = []
            words = text.split()
            while words:
                line = ''
                while words and draw.textbbox((0, 0), line + words[0], font=font)[2] <= max_width:
                    line += words.pop(0) + ' '
                if not line:
                    break
                lines.append(line.strip())
            return lines

        max_text_width = int(w * 0.88)
        wrapped_lines = wrap_text(text.strip(), max_text_width)
        if not wrapped_lines:
            result_path = RESULT_DIR / f"result_{uuid.uuid4().hex[:10]}.jpg"
            image.convert("RGB").save(result_path, quality=92)
            return result_path

        line_heights = [draw.textbbox((0, 0), line, font=font)[3] for line in wrapped_lines]
        line_spacing = int(max(line_heights) * 0.3) if line_heights else 10
        total_text_height = sum(line_heights) + (len(wrapped_lines) - 1) * line_spacing

        if position.lower() == "top":
            start_y = int(h * 0.08)
        elif position.lower() == "bottom":
            start_y = h - total_text_height - int(h * 0.08)
        else:
            start_y = (h - total_text_height) // 2

        current_y = start_y
        for i, line in enumerate(wrapped_lines):
            bbox = draw.textbbox((0, 0), line, font=font)
            text_w = bbox[2] - bbox[0]
            text_x = (w - text_w) // 2

            # Тень
            for dx, dy in [(-1,-1), (-1,1), (1,-1), (1,1)]:
                draw.text((text_x + dx, current_y + dy), line, font=font, fill=(0, 0, 0))
            # Белый текст
            draw.text((text_x, current_y), line, font=font, fill=(255, 255, 255))

            current_y += line_heights[i] + line_spacing

        result_path = RESULT_DIR / f"result_{uuid.uuid4().hex[:10]}.jpg"
        image.convert("RGB").save(result_path, quality=92)
        return result_path

    except Exception as e:
        print(f"Ошибка при наложении текста: {e}")
        return None

# === Генерация слоганов ===
def generate_slogans(theme: str, count: int = 3) -> List[str]:
    prompt = (
        f"Придумай ровно {count} коротких, мощных, двухстрочных слогана "
        f"на тему «{theme}». Каждый слоган должен быть креативным, запоминающимся "
        "и подходить для размещения на постере/картинке. "
        "Нумеруй их строго так: 1. 2. 3. (каждый с новой строки)"
    )

    try:
        with GigaChat(credentials=GIGACHAT_CREDENTIALS, verify_ssl_certs=False) as client:
            response = client.chat(prompt)
            if not hasattr(response, 'choices') or not response.choices:
                raise ValueError("Пустой ответ от GigaChat")
            text = response.choices[0].message.content.strip()

        slogans = []
        for line in text.split('\n'):
            line = line.strip()
            if line and any(c.isdigit() for c in line[:2]):
                cleaned = re.sub(r'^\d+\.?\s*', '', line).strip()
                if cleaned:
                    slogans.append(cleaned)
        return slogans[:count] or ["Не удалось сгенерировать слоганы"]
    except Exception as e:
        error_msg = f"Ошибка GigaChat: {str(e)}"
        print(error_msg)
        return [error_msg]

# === Эндпоинты ===
@app.post("/api/generate-image")
async def generate_image(req: GenerateImageRequest):
    width, height = get_resolution(req.aspect_ratio)
    files = []
    for i in range(1, req.count + 1):
        p = await generate_image_with_webui(
            req.prompt, req.style, width, height,
            guidance_level=req.guidance_level, index=i
        )
        if p:
            files.append(p.name)
    if not files:
        raise HTTPException(500, "Не удалось сгенерировать изображения")
    return {"status": "ok", "generated_files": files}

@app.post("/api/generate-slogans")
async def gen_slogans(req: GenerateSlogansRequest):
    return {"status": "ok", "slogans": generate_slogans(req.theme, req.count)}

@app.post("/api/add-text")
async def add_text(req: AddTextRequest):
    img_path = OUTPUT_DIR / req.image_filename
    if not img_path.is_file():
        raise HTTPException(404, "Изображение не найдено")
    result = add_text_to_image(img_path, req.text, req.position, req.font, req.font_size)
    if not result:
        raise HTTPException(500, "Не удалось добавить текст")
    return FileResponse(result, media_type="image/jpeg", filename="result.jpg")

@app.get("/api/images/{filename}")
async def get_image(filename: str):
    path = OUTPUT_DIR / filename
    if not path.is_file():
        raise HTTPException(404, "Файл не найден")
    return FileResponse(path)

# === Запуск ===
if __name__ == "__main__":
    import uvicorn
    if sys.platform.startswith('win'):
        asyncio.set_event_loop_policy(asyncio.WindowsSelectorEventLoopPolicy())
    uvicorn.run(app, host="0.0.0.0", port=8000)
