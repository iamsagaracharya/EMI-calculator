"""
EMI Nepal — 60-second TVC generator.

Renders 1920x1080 @ 30fps frames with Pillow, generates a voiceover with macOS `say`,
synthesises a soft music bed with numpy, and muxes everything to H.264/AAC MP4 with ffmpeg.

Usage:
  python3 scripts/tvc/make_tvc.py --ffmpeg /path/to/ffmpeg --out public/media
Requires: macOS (for `say` and Avenir Next font), Pillow, numpy, ffmpeg.
All figures shown come from the app's calculation for Rs. 50,00,000 @ 8% for 10 years.
"""
import argparse
import math
import os
import subprocess
import tempfile
import wave

import numpy as np
from PIL import Image, ImageDraw, ImageFont

W, H, FPS, DURATION = 1920, 1080, 30, 60.0
FONT = '/System/Library/Fonts/Avenir Next.ttc'
FACE = {'bold': 0, 'demi': 2, 'medium': 5, 'regular': 7, 'heavy': 8}

NAVY = (18, 51, 91)
NAVY_DARK = (11, 33, 61)
GREEN = (22, 163, 74)
BG = (247, 249, 252)
WHITE = (255, 255, 255)
TEXT = (24, 34, 48)
MUTED = (102, 112, 133)
BORDER = (228, 231, 236)
PRINCIPAL = (31, 95, 173)
INTEREST = (224, 137, 26)

# Exact values from the app (src/services/emi) for 50 lakh @ 8% / 120 months.
EMI = 60663.80
TOTAL_INTEREST = 2279655.50
TOTAL_PAYMENT = 7279655.50
PRINCIPAL_AMT = 5000000
ROWS = [
    (1, 60663.80, 27330.47, 33333.33, 4972669.53),
    (2, 60663.80, 27512.67, 33151.13, 4945156.86),
    (3, 60663.80, 27696.09, 32967.71, 4917460.77),
    (4, 60663.80, 27880.73, 32783.07, 4889580.04),
    (5, 60663.80, 28066.60, 32597.20, 4861513.44),
]

# (start seconds, line) — voiceover
VO = [
    (0.6, 'Dreaming of your own home?'),
    (6.4, 'A new car, a bike, or growing your business?'),
    (12.4, 'The big question is: how much will you pay every month?'),
    (18.6, 'Meet E M I Nepal. The free loan calculator, made for Nepal.'),
    (24.2, 'Just enter your loan amount, interest rate, and tenure.'),
    (30.4, 'Tap calculate.'),
    (33.6, 'Fifty lakh, at eight percent, for ten years? Your E M I is about sixty thousand, six hundred and sixty four rupees a month.'),
    (42.2, 'See exactly how much goes to principal and interest, month by month.'),
    (48.6, 'Free. No sign up. And private. Everything stays on your device.'),
    (54.6, 'E M I Nepal. Calculate. Compare. Plan your loan.'),
]

_font_cache = {}


def font(size, weight='bold'):
    key = (size, weight)
    if key not in _font_cache:
        _font_cache[key] = ImageFont.truetype(FONT, size, index=FACE[weight])
    return _font_cache[key]


# ---------- helpers ----------

def clamp(x, a=0.0, b=1.0):
    return max(a, min(b, x))


def ease_out(x):
    x = clamp(x)
    return 1 - (1 - x) ** 3


def ease_in_out(x):
    x = clamp(x)
    return 4 * x ** 3 if x < 0.5 else 1 - (-2 * x + 2) ** 3 / 2


def mix(c1, c2, a):
    a = clamp(a)
    return tuple(int(round(c1[i] + (c2[i] - c1[i]) * a)) for i in range(3))


def progress(t, start, dur):
    return ease_out((t - start) / dur)


def group_np(n, decimals=0):
    s = f'{abs(n):.{decimals}f}'
    ip, _, fp = s.partition('.')
    if len(ip) > 3:
        last3, rest = ip[-3:], ip[:-3]
        parts = []
        while len(rest) > 2:
            parts.insert(0, rest[-2:])
            rest = rest[:-2]
        if rest:
            parts.insert(0, rest)
        ip = ','.join(parts) + ',' + last3
    return ip + ('.' + fp if fp else '')


def npr(n, decimals=0):
    return 'Rs. ' + group_np(n, decimals)


def text(d, xy, s, f, fill, bg, a=1.0, anchor='la', dy=0):
    """Draw text faded toward bg by (1-a) and slid up by (1-a)*dy."""
    if a <= 0:
        return
    x, y = xy
    d.text((x, y + (1 - ease_out(a)) * dy), s, font=f, fill=mix(bg, fill, a), anchor=anchor)


def rrect(d, box, r, fill, outline=None, width=1):
    d.rounded_rectangle(box, radius=r, fill=fill, outline=outline, width=width)


def logo(d, x, y, s, bg, a=1.0):
    """EMI Nepal mark (scaled from public/favicon.svg, 32x32 grid)."""
    k = s / 32
    tile = (38, 84, 140) if bg == NAVY else NAVY
    rrect(d, (x, y, x + s, y + s), int(8 * k), mix(bg, tile, a))
    w = max(2, int(2.5 * k))
    white = mix(bg, WHITE, a) if a < 1 else WHITE
    P = lambda px, py: (x + px * k, y + py * k)
    d.line([P(9, 22), P(9, 10), P(17, 10)], fill=white, width=w, joint='curve')
    d.line([P(9, 16), P(15, 16)], fill=white, width=w)
    d.line([P(9, 22), P(17, 22)], fill=white, width=w)
    d.line([P(20, 22), P(23, 17), P(26, 19)], fill=mix(bg, GREEN, a), width=w, joint='curve')


def house(d, cx, cy, s, color, a, bg):
    c = mix(bg, color, a)
    d.polygon([(cx - s, cy), (cx, cy - s * 0.85), (cx + s, cy)], fill=c)
    d.rectangle((cx - s * 0.75, cy, cx + s * 0.75, cy + s * 0.9), fill=c)
    d.rectangle((cx - s * 0.18, cy + s * 0.35, cx + s * 0.18, cy + s * 0.9), fill=bg)
    d.rectangle((cx + s * 0.35, cy + s * 0.2, cx + s * 0.6, cy + s * 0.45), fill=bg)


def mountains(d, a):
    """Stylised Himalayan skyline along the bottom."""
    base = H
    peaks1 = [(0, base), (0, 820), (260, 640), (420, 760), (640, 560), (820, 720), (1000, 600), (1240, 780),
              (1440, 590), (1660, 740), (1920, 640), (1920, base)]
    peaks2 = [(0, base), (0, 900), (300, 780), (560, 880), (860, 760), (1180, 900), (1500, 790), (1920, 880), (1920, base)]
    d.polygon(peaks1, fill=mix(NAVY, (40, 78, 125), a))
    for px, py in [(640, 560), (1440, 590), (260, 640)]:
        d.polygon([(px, py), (px - 55, py + 50), (px - 15, py + 40), (px + 10, py + 58), (px + 50, py + 45)],
                  fill=mix(NAVY, (225, 233, 243), a))
    d.polygon(peaks2, fill=mix(NAVY, NAVY_DARK, a))


# ---------- scenes ----------
# Each scene: (start, end, draw_fn(img, d, t_local, dur)). Scenes cross-fade.

def scene_dream(img, d, t, dur):
    d.rectangle((0, 0, W, H), fill=NAVY)
    mountains(d, progress(t, 0, 1.5))
    house(d, W // 2, 250, 110 * (0.6 + 0.4 * progress(t, 0.3, 1.2)), WHITE, progress(t, 0.3, 1.0), NAVY)
    # sun
    sa = progress(t, 0.8, 1.2)
    d.ellipse((1500, 160, 1640, 300), fill=mix(NAVY, (246, 196, 83), sa))
    text(d, (W // 2, 450), 'Dreaming of your own home?', font(96, 'bold'), WHITE, NAVY, progress(t, 0.6, 0.8), 'mm', 40)


def scene_categories(img, d, t, dur):
    d.rectangle((0, 0, W, H), fill=BG)
    text(d, (W // 2, 250), 'A new car. A bike. Your business.', font(84, 'bold'), NAVY, BG, progress(t, 0.1, 0.7), 'mm', 30)
    chips = ['Home', 'Car', 'Bike', 'Personal', 'Business', 'Education', 'EV']
    f = font(46, 'demi')
    widths = [d.textlength(c, font=f) + 90 for c in chips]
    gap = 28
    rows = [chips[:4], chips[4:]]
    idx = 0
    for ri, row in enumerate(rows):
        rw = sum(widths[chips.index(c)] for c in row) + gap * (len(row) - 1)
        x = (W - rw) / 2
        y = 450 + ri * 150
        for c in row:
            w = widths[chips.index(c)]
            a = progress(t, 0.8 + idx * 0.25, 0.5)
            active = c == 'Car' and t > 3.2
            fill = mix(BG, NAVY if active else WHITE, a)
            outline = mix(BG, NAVY if active else BORDER, a)
            yy = y + (1 - a) * 30
            rrect(d, (x, yy, x + w, yy + 100), 50, fill, outline, 3)
            d.text((x + w / 2, yy + 50), c, font=f, fill=mix(BG, WHITE if active else TEXT, a), anchor='mm')
            x += w + gap
            idx += 1


def scene_question(img, d, t, dur):
    d.rectangle((0, 0, W, H), fill=BG)
    text(d, (W // 2, 360), 'How much will you pay', font(104, 'bold'), TEXT, BG, progress(t, 0.1, 0.7), 'mm', 40)
    text(d, (W // 2, 500), 'every month?', font(104, 'bold'), NAVY, BG, progress(t, 0.5, 0.7), 'mm', 40)
    # pulsing question mark badge
    a = progress(t, 1.2, 0.6)
    pulse = 1 + 0.06 * math.sin(t * 4)
    r = 70 * pulse
    d.ellipse((W / 2 - r, 720 - r, W / 2 + r, 720 + r), fill=mix(BG, INTEREST, a))
    d.text((W / 2, 722), '?', font=font(110, 'heavy'), fill=mix(INTEREST, WHITE, a), anchor='mm')


def scene_brand(img, d, t, dur):
    d.rectangle((0, 0, W, H), fill=NAVY)
    a = progress(t, 0.1, 0.8)
    s = int(180 * (0.7 + 0.3 * a))
    logo(d, W // 2 - s // 2, 300 - s // 2 + 40, s, NAVY, a)
    fa = progress(t, 0.6, 0.7)
    f = font(120, 'heavy')
    w1 = d.textlength('EMI ', font=f)
    w2 = d.textlength('Nepal', font=f)
    x0 = (W - w1 - w2) / 2
    text(d, (x0, 560), 'EMI ', f, WHITE, NAVY, fa, 'lm', 30)
    text(d, (x0 + w1, 560), 'Nepal', f, GREEN, NAVY, fa, 'lm', 30)
    text(d, (W // 2, 700), 'The free loan EMI calculator made for Nepal', font(48, 'medium'), (200, 212, 228), NAVY,
         progress(t, 1.2, 0.7), 'mm', 20)


def phone_frame(d, x, y, w, h):
    rrect(d, (x - 18, y - 18, x + w + 18, y + h + 18), 70, (20, 24, 32))
    rrect(d, (x, y, x + w, y + h), 54, BG)
    rrect(d, (x + w / 2 - 80, y + 14, x + w / 2 + 80, y + 44), 15, (20, 24, 32))


def typed(s, t, start, cps=10):
    n = int(clamp((t - start) * cps, 0, len(s)))
    return s[:n]


def draw_form(d, x, y, w, t, values_t, pressed=False):
    """App form mock inside the phone. values_t: times at which each field types."""
    pad = 36
    rrect(d, (x, y, x + w, y + 980), 30, WHITE, BORDER, 2)
    d.text((x + pad, y + 40), 'Loan details', font=font(40, 'bold'), fill=NAVY)
    # chips
    cx = x + pad
    for c, active in [('Home', True), ('Car', False), ('Bike', False)]:
        cw = d.textlength(c, font=font(28, 'demi')) + 50
        rrect(d, (cx, y + 115, cx + cw, y + 170), 28, NAVY if active else WHITE, NAVY if active else BORDER, 2)
        d.text((cx + cw / 2, y + 142), c, font=font(28, 'demi'), fill=WHITE if active else TEXT, anchor='mm')
        cx += cw + 14

    fields = [
        ('Loan amount (NPR)', 'Rs. ', '50,00,000', '', 'Rs. 50 lakh'),
        ('Annual interest rate', '', '8', '%', ''),
        ('Loan tenure', '', '10', '  Years', '120 monthly installments'),
    ]
    fy = y + 220
    for i, (label, pre, val, suf, hint) in enumerate(fields):
        st = values_t[i]
        active = st <= t < st + 2.0
        d.text((x + pad, fy), label, font=font(30, 'demi'), fill=TEXT)
        box = (x + pad, fy + 50, x + w - pad, fy + 140)
        rrect(d, box, 16, WHITE, NAVY if active else BORDER, 4 if active else 2)
        shown = typed(val, t, st, 8)
        s = (pre + shown + (suf if shown == val else '')) if shown else ''
        d.text((box[0] + 26, fy + 95), s, font=font(40, 'demi'), fill=TEXT, anchor='lm')
        if active and int(t * 2.5) % 2 == 0:
            cur_x = box[0] + 26 + d.textlength(pre + shown, font=font(40, 'demi')) + 4
            d.line([(cur_x, fy + 72), (cur_x, fy + 118)], fill=NAVY, width=3)
        if hint and shown == val:
            d.text((x + pad, fy + 160), hint, font=font(26, 'regular'), fill=MUTED)
        fy += 230

    by = y + 880
    col = NAVY_DARK if pressed else NAVY
    sc = 0.97 if pressed else 1.0
    bx0, bx1 = x + pad, x + w - pad
    cx_ = (bx0 + bx1) / 2
    hw = (bx1 - bx0) / 2 * sc
    rrect(d, (cx_ - hw, by - 40 * sc, cx_ + hw, by + 40 * sc), 18, col)
    d.text((cx_, by), 'Calculate EMI', font=font(36, 'bold'), fill=WHITE, anchor='mm')
    return (cx_, by)


def scene_demo(img, d, t, dur):
    d.rectangle((0, 0, W, H), fill=BG)
    # left copy
    steps = [('1', 'Loan amount', 0.6), ('2', 'Interest rate', 2.6), ('3', 'Tenure', 4.2)]
    text(d, (180, 250), 'It takes seconds.', font(72, 'bold'), NAVY, BG, progress(t, 0.1, 0.6), 'la', 20)
    for i, (n, label, st) in enumerate(steps):
        a = progress(t, st, 0.5)
        yy = 420 + i * 130
        d.ellipse((180, yy, 260, yy + 80), fill=mix(BG, GREEN if t > st + 1.5 else NAVY, a))
        d.text((220, yy + 40), n, font=font(40, 'bold'), fill=mix(BG, WHITE, a), anchor='mm')
        text(d, (300, yy + 40), label, font(52, 'demi'), TEXT, BG, a, 'lm')
    # phone
    px, py, pw, ph = 1060, 60, 640, 1300
    phone_frame(d, px, py, pw, ph)
    pressed = 6.6 <= t < 7.1
    bx, by = draw_form(d, px + 30, py + 90, pw - 60, t, [0.6, 2.6, 4.2], pressed)
    # tap indicator
    if t >= 6.0:
        ta = progress(t, 6.0, 0.4)
        tx = bx + 220
        ty = by + (1 - ta) * 160
        r = 34
        ring = 1 + max(0, (t - 6.6)) * 2.5 if t > 6.6 else 1
        if t > 6.6 and ring < 3:
            rr = r * ring
            d.ellipse((tx - rr, ty - rr, tx + rr, ty + rr), outline=mix(WHITE, GREEN, 1 - (ring - 1) / 2), width=5)
        d.ellipse((tx - r, ty - r, tx + r, ty + r), fill=(255, 255, 255), outline=TEXT, width=4)


def scene_result(img, d, t, dur):
    d.rectangle((0, 0, W, H), fill=BG)
    # result card (mirrors the app's EMIResultCard)
    x0, y0, x1 = 160, 110, 1760
    a = progress(t, 0.0, 0.6)
    rrect(d, (x0, y0 + (1 - a) * 40, x1, 960 + (1 - a) * 40), 40, mix(BG, WHITE, a), mix(BG, BORDER, a), 2)
    oy = (1 - a) * 40
    d.rounded_rectangle((x0, y0 + oy, x1, y0 + 390 + oy), radius=40, fill=mix(BG, NAVY, a), corners=(True, True, False, False))
    text(d, (x0 + 80, y0 + 70 + oy), 'Monthly EMI · Home loan', font(44, 'medium'), (200, 212, 228), NAVY, a)
    # count-up
    c = ease_in_out((t - 0.5) / 2.2)
    text(d, (x0 + 80, y0 + 210 + oy), npr(EMI * c, 2), font(150, 'heavy'), WHITE, NAVY, a, 'lm')
    text(d, (x0 + 80, y0 + 320 + oy), '8% per year · 10 years (120 installments)', font(42, 'medium'), (200, 212, 228), NAVY, a)
    # stats
    stats = [('PRINCIPAL', npr(PRINCIPAL_AMT), 'Rs. 50 lakh'),
             ('TOTAL INTEREST', npr(TOTAL_INTEREST), 'Rs. 22.8 lakh'),
             ('TOTAL REPAYMENT', npr(TOTAL_PAYMENT), 'Rs. 72.8 lakh')]
    cw = (x1 - x0 - 160 - 60) / 3
    for i, (lab, val, sub) in enumerate(stats):
        sa = progress(t, 2.4 + i * 0.35, 0.5)
        sx = x0 + 80 + i * (cw + 30)
        sy = y0 + 450 + (1 - sa) * 30
        rrect(d, (sx, sy, sx + cw, sy + 250), 24, mix(WHITE, BG, sa), mix(WHITE, BORDER, sa), 2)
        d.text((sx + 40, sy + 45), lab, font=font(30, 'demi'), fill=mix(WHITE, MUTED, sa))
        d.text((sx + 40, sy + 125), val, font=font(58, 'bold'), fill=mix(WHITE, TEXT, sa), anchor='lm')
        d.text((sx + 40, sy + 195), sub, font=font(32, 'medium'), fill=mix(WHITE, MUTED, sa), anchor='lm')
    text(d, (x0 + 80, y0 + 760 + oy), 'Calculated instantly · Nepali rupee format · lakh & crore',
         font(36, 'medium'), MUTED, WHITE, progress(t, 4.0, 0.6))


def scene_breakdown(img, d, t, dur):
    d.rectangle((0, 0, W, H), fill=BG)
    text(d, (160, 120), 'Principal vs interest', font(72, 'bold'), NAVY, BG, progress(t, 0.0, 0.5), 'la', 20)
    # part-to-whole bar
    total_w = 1600
    pp = PRINCIPAL_AMT / TOTAL_PAYMENT
    g = ease_in_out((t - 0.4) / 1.4)
    pw = total_w * pp * g
    iw = total_w * (1 - pp) * g
    y = 270
    if pw > 2:
        rrect(d, (160, y, 160 + pw, y + 70), 35 if pw > 80 else 0, PRINCIPAL)
        if pw > 70:
            d.rectangle((160 + pw - 35, y, 160 + pw, y + 70), fill=PRINCIPAL)
    if iw > 80:
        x = 160 + total_w * pp + 6
        d.rounded_rectangle((x, y, x + iw - 6, y + 70), radius=35, fill=INTEREST)
        d.rectangle((x, y, x + 35, y + 70), fill=INTEREST)
    la = progress(t, 1.6, 0.5)
    d.rectangle((160, 380, 190, 410), fill=mix(BG, PRINCIPAL, la))
    text(d, (210, 395), f'Principal  {pp * 100:.1f}%  ·  {npr(PRINCIPAL_AMT)}', font(40, 'demi'), TEXT, BG, la, 'lm')
    d.rectangle((1000, 380, 1030, 410), fill=mix(BG, INTEREST, la))
    text(d, (1050, 395), f'Interest  {(1 - pp) * 100:.1f}%  ·  {npr(TOTAL_INTEREST)}', font(40, 'demi'), TEXT, BG, la, 'lm')
    # schedule table
    ta = progress(t, 2.2, 0.5)
    tx0, ty0, tx1 = 160, 500, 1760
    rrect(d, (tx0, ty0, tx1, ty0 + 520), 24, mix(BG, WHITE, ta), mix(BG, BORDER, ta), 2)
    cols = ['Month', 'EMI', 'Principal', 'Interest', 'Balance']
    xs = [tx0 + 60, tx0 + 520, tx0 + 860, tx0 + 1180, tx1 - 60]
    for i, cname in enumerate(cols):
        text(d, (xs[i], ty0 + 55), cname.upper(), font(30, 'demi'), MUTED, WHITE, ta, 'lm' if i == 0 else 'rm')
    for ri, row in enumerate(ROWS):
        ra = progress(t, 2.6 + ri * 0.3, 0.4)
        ry = ty0 + 140 + ri * 78
        d.line([(tx0 + 30, ry - 39), (tx1 - 30, ry - 39)], fill=mix(WHITE, BORDER, ra), width=2)
        vals = [str(row[0])] + [group_np(v, 2) for v in row[1:]]
        for i, v in enumerate(vals):
            text(d, (xs[i], ry), v, font(38, 'demi' if i == 0 else 'medium'), TEXT, WHITE, ra, 'lm' if i == 0 else 'rm')


def scene_benefits(img, d, t, dur):
    d.rectangle((0, 0, W, H), fill=NAVY)
    items = [('Free', 'No fees, no ads'), ('No sign-up', 'Just open and calculate'),
             ('Private', 'Runs in your browser'), ('Mobile-first', 'Works on any phone')]
    cw, ch, gap = 380, 380, 40
    x = (W - (cw * 4 + gap * 3)) / 2
    for i, (title, sub) in enumerate(items):
        a = progress(t, 0.2 + i * 0.45, 0.6)
        y = 350 + (1 - a) * 60
        rrect(d, (x, y, x + cw, y + ch), 32, mix(NAVY, (30, 66, 110), a))
        cx = x + cw / 2
        d.ellipse((cx - 50, y + 50, cx + 50, y + 150), fill=mix(NAVY, GREEN, a))
        # check mark
        d.line([(cx - 22, y + 100), (cx - 6, y + 118), (cx + 26, y + 82)], fill=mix(NAVY, WHITE, a), width=9, joint='curve')
        d.text((cx, y + 225), title, font=font(54, 'bold'), fill=mix(NAVY, WHITE, a), anchor='mm')
        d.text((cx, y + 295), sub, font=font(30, 'medium'), fill=mix(NAVY, (200, 212, 228), a), anchor='mm')
        x += cw + gap


def scene_endcard(img, d, t, dur):
    d.rectangle((0, 0, W, H), fill=NAVY)
    a = progress(t, 0.1, 0.6)
    s = 150
    f = font(130, 'heavy')
    w1 = d.textlength('EMI ', font=f)
    w2 = d.textlength('Nepal', font=f)
    total = s + 40 + w1 + w2
    x0 = (W - total) / 2
    logo(d, x0, 250, s, NAVY, a)
    text(d, (x0 + s + 40, 325), 'EMI ', f, WHITE, NAVY, a, 'lm')
    text(d, (x0 + s + 40 + w1, 325), 'Nepal', f, GREEN, NAVY, a, 'lm')
    text(d, (W // 2, 500), 'Calculate. Compare. Plan your loan.', font(64, 'demi'), WHITE, NAVY, progress(t, 0.7, 0.6), 'mm', 20)
    ba = progress(t, 1.4, 0.6)
    bw = 520
    rrect(d, (W / 2 - bw / 2, 590, W / 2 + bw / 2, 690), 50, mix(NAVY, GREEN, ba))
    d.text((W / 2, 640), 'Try it free today', font=font(46, 'bold'), fill=mix(NAVY, WHITE, ba), anchor='mm')
    text(d, (W // 2, 1035), 'Estimates only. Actual bank terms, fees and rates may differ. Not a loan offer or financial advice.',
         font(28, 'regular'), (190, 202, 220), NAVY_DARK, progress(t, 1.8, 0.6), 'mm')


SCENES = [
    (0.0, 6.2, scene_dream),
    (6.0, 12.2, scene_categories),
    (12.0, 18.4, scene_question),
    (18.2, 24.0, scene_brand),
    (23.8, 33.4, scene_demo),
    (33.2, 42.0, scene_result),
    (41.8, 48.4, scene_breakdown),
    (48.2, 54.4, scene_benefits),
    (54.2, 60.0, scene_endcard),
]
XFADE = 0.2


def render_frame(t):
    active = [(s, e, fn) for s, e, fn in SCENES if s <= t < e or (t >= 60 - 1e-9 and e == 60.0)]
    frames = []
    for s, e, fn in active:
        img = Image.new('RGB', (W, H), BG)
        fn(img, ImageDraw.Draw(img), t - s, e - s)
        frames.append((s, e, img))
    if len(frames) == 1:
        out = frames[0][2]
    else:
        (s0, e0, a), (s1, e1, b) = frames[0], frames[-1]
        out = Image.blend(a, b, clamp((t - s1) / (e0 - s1)))
    # global fade from/to black at very start/end
    k = min(clamp(t / 0.4), clamp((DURATION - t) / 0.6))
    if k < 1:
        out = Image.blend(Image.new('RGB', (W, H), (0, 0, 0)), out, k)
    return out


# ---------- audio ----------

def read_wav(path):
    with wave.open(path) as w:
        sr = w.getframerate()
        data = np.frombuffer(w.readframes(w.getnframes()), dtype=np.int16).astype(np.float32) / 32768
        if w.getnchannels() == 2:
            data = data.reshape(-1, 2).mean(axis=1)
    return sr, data


def make_audio(ffmpeg, tmp, out_wav):
    sr = 44100
    n = int(sr * DURATION)
    voice = np.zeros(n, dtype=np.float32)
    for i, (start, line) in enumerate(VO):
        aiff = os.path.join(tmp, f'vo{i}.aiff')
        wav = os.path.join(tmp, f'vo{i}.wav')
        subprocess.run(['say', '-v', 'Aman', '-r', '175', '-o', aiff, line], check=True)
        subprocess.run([ffmpeg, '-y', '-loglevel', 'error', '-i', aiff, '-ar', str(sr), '-ac', '1', wav], check=True)
        _, v = read_wav(wav)
        a = int(start * sr)
        b = min(n, a + len(v))
        voice[a:b] += v[: b - a]
        print(f'  VO {i}: {start:5.1f}s – {start + len(v) / sr:5.1f}s  {line}')

    # Music bed: gentle I–V–vi–IV pad in C with a soft pluck arpeggio.
    t = np.arange(n) / sr
    chords = [[261.63, 329.63, 392.00], [196.00, 246.94, 293.66], [220.00, 261.63, 329.63], [174.61, 220.00, 261.63]]
    bar = 4.0
    music = np.zeros(n, dtype=np.float32)
    for ci in range(int(DURATION / bar) + 1):
        chord = chords[ci % 4]
        a, b = int(ci * bar * sr), min(n, int((ci + 1) * bar * sr))
        if a >= n:
            break
        tt = t[a:b] - ci * bar
        env = np.minimum(1, tt / 0.6) * np.minimum(1, (bar - tt) / 0.6)
        for f0 in chord:
            music[a:b] += 0.05 * env * (np.sin(2 * np.pi * f0 * tt) + 0.3 * np.sin(2 * np.pi * f0 * 2 * tt))
        # arpeggio: 8th notes
        for k in range(8):
            st = k * 0.5
            f0 = chord[k % 3] * 2
            s0 = a + int(st * sr)
            s1 = min(b, s0 + int(0.45 * sr))
            if s0 >= b:
                break
            ttt = np.arange(s1 - s0) / sr
            music[s0:s1] += 0.035 * np.exp(-ttt * 6) * np.sin(2 * np.pi * f0 * ttt)
    # duck music under voice
    env = np.convolve(np.abs(voice), np.ones(4410) / 4410, mode='same')
    duck = 1 - 0.55 * np.clip(env * 25, 0, 1)
    fade = np.minimum(1, t / 1.0) * np.minimum(1, (DURATION - t) / 2.0)
    mixdown = voice * 0.95 + music * duck * fade
    mixdown /= max(1.0, np.max(np.abs(mixdown)) / 0.95)
    with wave.open(out_wav, 'w') as w:
        w.setnchannels(1)
        w.setsampwidth(2)
        w.setframerate(sr)
        w.writeframes((mixdown * 32767).astype(np.int16).tobytes())


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--ffmpeg', default='ffmpeg')
    ap.add_argument('--out', default='public/media')
    args = ap.parse_args()
    os.makedirs(args.out, exist_ok=True)
    mp4 = os.path.join(args.out, 'emi-nepal-tvc.mp4')
    poster = os.path.join(args.out, 'emi-nepal-tvc-poster.jpg')

    with tempfile.TemporaryDirectory() as tmp:
        print('Audio…')
        audio = os.path.join(tmp, 'audio.wav')
        make_audio(args.ffmpeg, tmp, audio)

        print('Video…')
        proc = subprocess.Popen([
            args.ffmpeg, '-y', '-loglevel', 'error',
            '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', f'{W}x{H}', '-r', str(FPS), '-i', '-',
            '-i', audio,
            '-c:v', 'libx264', '-preset', 'medium', '-crf', '22', '-pix_fmt', 'yuv420p', '-profile:v', 'high',
            '-c:a', 'aac', '-b:a', '128k', '-movflags', '+faststart', '-shortest', mp4,
        ], stdin=subprocess.PIPE)
        total = int(DURATION * FPS)
        for i in range(total):
            frame = render_frame(i / FPS)
            proc.stdin.write(frame.tobytes())
            if i % 150 == 0:
                print(f'  frame {i}/{total}')
        proc.stdin.close()
        if proc.wait() != 0:
            raise SystemExit('ffmpeg failed')

    render_frame(37.0).convert('RGB').save(poster, quality=85)
    print('Wrote', mp4, 'and', poster)


if __name__ == '__main__':
    main()
