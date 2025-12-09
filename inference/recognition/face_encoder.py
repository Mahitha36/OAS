# inference/recognition/face_encoder.py

import torch
import numpy as np
from facenet_pytorch import InceptionResnetV1
from torchvision import transforms
from PIL import Image

class FaceEncoder:
    """
    Wraps facenet-pytorch InceptionResnetV1.
    Produces L2-normalized 512-d embeddings.
    """

    def __init__(self, device: str = None):
        if device is None:
            device = "cuda" if torch.cuda.is_available() else "cpu"
        self.device = device
        self.model = InceptionResnetV1(pretrained="vggface2").eval().to(self.device)
        self.preproc = transforms.Compose(
            [
                transforms.Resize((160, 160)),
                transforms.ToTensor(),
                transforms.Normalize([0.5, 0.5, 0.5], [0.5, 0.5, 0.5]),
            ]
        )

    def embed(self, face_img):
        """
        face_img: numpy array (H,W,3, BGR or RGB) or PIL.Image
        returns: np.ndarray float32 shape (512,)
        """
        if isinstance(face_img, np.ndarray):
            # assume BGR from OpenCV; convert to RGB
            face_img = Image.fromarray(face_img[:, :, ::-1])
        x = self.preproc(face_img).unsqueeze(0).to(self.device)
        with torch.no_grad():
            emb = self.model(x).cpu().numpy().squeeze()
        # L2 normalize
        emb = emb / (np.linalg.norm(emb) + 1e-8)
        return emb.astype("float32")
