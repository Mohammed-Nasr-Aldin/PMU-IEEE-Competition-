from PIL import Image
BEIGE = (236, 221, 190, 255)  # #ECDDBE
PAD = 40
for f in ["si-clash-logo.png", "website/photos/system-arch.png"]:
    im = Image.open(f).convert("RGBA")
    bg = Image.new("RGBA", (im.width + 2*PAD, im.height + 2*PAD), BEIGE)
    bg.alpha_composite(im, (PAD, PAD))
    bg.convert("RGB").save(f.replace(".png", "-beige.png"))
