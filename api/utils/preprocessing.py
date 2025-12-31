import numpy as np
from PIL import Image
import io

def preprocess_image(file_contents):
    image = Image.open(io.BytesIO(file_contents)).convert("L")
    image = image.resize((256, 256))
    image_array = np.array(image) / 255.0
    image_array = np.expand_dims(image_array, axis=-1)
    image_array = np.expand_dims(image_array, axis=0)
    return image_array
