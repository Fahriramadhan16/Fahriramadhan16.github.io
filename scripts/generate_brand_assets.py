"""Generate original 1200x630 Open Graph PNG, apple-touch-icon, and favicon using Pillow."""
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont

PUBLIC = Path("public")
PROFILE = PUBLIC / "assets/profile/profile-photo.webp"

# Try finding crisp system sans-serif fonts
def load_font(size: int, bold: bool = False):
    candidates = (
        [
            "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf",
            "/usr/share/fonts/truetype/liberation/LiberationSans-Bold.ttf",
            "/usr/share/fonts/truetype/ubuntu/Ubuntu-B.ttf",
        ]
        if bold
        else [
            "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf",
            "/usr/share/fonts/truetype/liberation/LiberationSans-Regular.ttf",
            "/usr/share/fonts/truetype/ubuntu/Ubuntu-R.ttf",
        ]
    )
    for path in candidates:
        if Path(path).exists():
            return ImageFont.truetype(path, size)
    return ImageFont.load_default()


# 1. Generate 1200x630 OG image
W, H = 1200, 630
img = Image.new("RGB", (W, H), (11, 11, 11))
draw = ImageDraw.Draw(img)

# Subtle dotted background grid along edges
for x in range(18, W, 24):
    for y in range(18, H, 24):
        if x < 110 or x > W - 110 or y < 70 or y > H - 70:
            draw.ellipse((x - 1, y - 1, x + 1, y + 1), fill=(48, 52, 60))

# Card surface
card = (64, 56, W - 64, H - 56)
draw.rounded_rectangle(card, radius=28, fill=(20, 20, 23), outline=(44, 44, 50), width=2)

# Subtle top accent bar clipped cleanly inside card
draw.rounded_rectangle((96, 56, W - 96, 61), radius=3, fill=(112, 186, 255))

# Diagonal accent subtle glow (layered muted blue pill)
draw.rounded_rectangle((118, 128, 386, 168), radius=20, fill=(26, 46, 68), outline=(72, 138, 198), width=1)
f_badge = load_font(19, bold=True)
draw.text((140, 137), "PORTFOLIO · 2026", font=f_badge, fill=(144, 206, 255))

# Name & headline
f_name = load_font(54, bold=True)
f_role = load_font(29, bold=False)
f_meta = load_font(20, bold=False)
f_pill = load_font(19, bold=False)

draw.text((118, 198), "M. Fahri Ramadhan", font=f_name, fill=(244, 244, 246))
draw.text((118, 274), "Information Systems & Data Analytics", font=f_role, fill=(112, 186, 255))

draw.text(
    (118, 334),
    "Web Apps · Databases · Dashboards · IT Operations",
    font=f_meta,
    fill=(176, 176, 184),
)
draw.text(
    (118, 368),
    "Universitas Sriwijaya · D3 Manajemen Informatika",
    font=f_meta,
    fill=(140, 142, 152),
)
draw.text(
    (118, 398),
    "GPA 3.91 / 4.00 · Baturaja, South Sumatra",
    font=f_meta,
    fill=(140, 142, 152),
)

# Skill pills
pills = ["Laravel & PHP", "Python & SQL", "React & TS", "Looker Studio"]
px = 118
for text in pills:
    bbox = draw.textbbox((0, 0), text, font=f_pill)
    tw = bbox[2] - bbox[0]
    pw = tw + 30
    draw.rounded_rectangle((px, 450, px + pw, 492), radius=10, fill=(30, 30, 35), outline=(56, 56, 64), width=1)
    draw.text((px + 15, 460), text, font=f_pill, fill=(224, 224, 232))
    px += pw + 12

# Footer domain
draw.text((118, 518), "fahriramadhan16.github.io", font=load_font(20, bold=True), fill=(210, 214, 224))

# Real rounded-square profile photo on right
if PROFILE.exists():
    avatar = Image.open(PROFILE).convert("RGB").resize((276, 276), Image.Resampling.LANCZOS)
    mask = Image.new("L", (276, 276), 0)
    mdraw = ImageDraw.Draw(mask)
    mdraw.rounded_rectangle((0, 0, 276, 276), radius=64, fill=255)
    # Soft outer border frame
    draw.rounded_rectangle((814, 158, 1102, 446), radius=70, fill=(11, 11, 11), outline=(70, 74, 86), width=3)
    img.paste(avatar, (820, 164), mask)

# Save OG PNG
img.save(PUBLIC / "og-image.png", "PNG", optimize=True)

# 2. Apple touch icon (180x180) & favicon-32.png (32x32)
def make_icon(size: int, out_name: str):
    icon = Image.new("RGBA", (size, size), (20, 20, 24, 255))
    idraw = ImageDraw.Draw(icon)
    r = int(size * 0.28)
    mask = Image.new("L", (size, size), 0)
    ImageDraw.Draw(mask).rounded_rectangle((0, 0, size, size), radius=r, fill=255)
    # Bold stylized F mark matching public/mark.svg
    s = size / 64.0
    pts = [
        (11 * s, 50 * s),
        (24 * s, 14 * s),
        (53 * s, 14 * s),
        (49 * s, 23 * s),
        (32 * s, 23 * s),
        (30 * s, 30 * s),
        (43 * s, 30 * s),
        (40 * s, 38 * s),
        (27 * s, 38 * s),
        (22 * s, 50 * s),
    ]
    idraw.polygon(pts, fill=(255, 255, 255, 255))
    out = Image.new("RGBA", (size, size), (0, 0, 0, 0))
    out.paste(icon, (0, 0), mask)
    out.save(PUBLIC / out_name, "PNG", optimize=True)

make_icon(180, "apple-touch-icon.png")
make_icon(32, "favicon-32.png")
print("Generated og-image.png (1200x630), apple-touch-icon.png (180x180), favicon-32.png (32x32).")
