# -*- coding: utf-8 -*-
"""Generate a placeholder/layout/master heavy PPTX for preview tests (uses local python-pptx)."""
import os
import sys

HERE = os.path.dirname(os.path.abspath(__file__))

try:
    from pptx import Presentation
except ImportError:
    raise SystemExit('python-pptx is required to regenerate template.pptx: pip install python-pptx')
from pptx.util import Inches, Pt
from pptx.dml.color import RGBColor
from pptx.enum.shapes import MSO_SHAPE, MSO_CONNECTOR
from pptx.chart.data import CategoryChartData
from pptx.enum.chart import XL_CHART_TYPE, XL_LEGEND_POSITION

OUT = os.path.join(HERE, 'fixtures', 'template.pptx')
PHOTO = os.path.join(HERE, 'fixtures', 'photo.png')

prs = Presentation()
prs.slide_width = Inches(13.333)
prs.slide_height = Inches(7.5)

# Slide 1: Title Slide layout (placeholders inherit positions / styles from master + layout)
slide = prs.slides.add_slide(prs.slide_layouts[0])
slide.shapes.title.text = '季度经营分析报告'
slide.placeholders[1].text = '财务中心  ·  2026 年 10 月'

# Slide 2: Title and Content layout
slide = prs.slides.add_slide(prs.slide_layouts[1])
slide.shapes.title.text = '一、核心经营指标'
body = slide.placeholders[1]
tf = body.text_frame
tf.text = '聚焦客户价值，升级产品体验'
tf.paragraphs[0].level = 0
p = tf.add_paragraph()
p.text = '重点客户季度回访率 100%'
p.level = 1
p = tf.add_paragraph()
p.text = '年度活跃客户 12,860 家'
p.level = 0
p = tf.add_paragraph()
p.text = '完善安全合规机制'
p.level = 0
run = p.runs[0]
run.font.bold = True
run.font.color.rgb = RGBColor(0xDC, 0x26, 0x26)
p = tf.add_paragraph()
p.text = '2027：规模化增长与平台化'
p.level = 1

# Slide 3: Title Only + table + shapes + picture
slide = prs.slides.add_slide(prs.slide_layouts[5])
slide.shapes.title.text = '二、区域销售与重点项目'
rows, cols = 5, 4
left, top, width, height = Inches(0.65), Inches(1.65), Inches(7.4), Inches(2.7)
table_shape = slide.shapes.add_table(rows, cols, left, top, width, height)
table = table_shape.table
headers = ['区域', '销售额（万元）', '同比增长', '负责人']
values = [
    ['华东', '1,280', '+18.5%', '林晓'],
    ['华南', '960', '+12.1%', '陈晨'],
    ['华北', '840', '+6.4%', '周宁'],
    ['西部', '620', '+3.2%', '赵磊'],
]
for c, text in enumerate(headers):
    cell = table.cell(0, c)
    cell.text = text
    cell.fill.solid()
    cell.fill.fore_color.rgb = RGBColor(0x1D, 0x4E, 0xD8)
    for paragraph in cell.text_frame.paragraphs:
        for run in paragraph.runs:
            run.font.bold = True
            run.font.size = Pt(14)
            run.font.color.rgb = RGBColor(0xFF, 0xFF, 0xFF)
for r, row in enumerate(values, start=1):
    for c, text in enumerate(row):
        table.cell(r, c).text = text

box = slide.shapes.add_shape(MSO_SHAPE.ROUNDED_RECTANGLE, Inches(8.45), Inches(1.65), Inches(4.2), Inches(1.15))
box.fill.solid()
box.fill.fore_color.rgb = RGBColor(0xEF, 0xF6, 0xFF)
box.line.color.rgb = RGBColor(0x93, 0xC5, 0xFD)
box.line.width = Pt(1.5)
box.text_frame.text = '重点区域保持稳健增长，中西部市场仍有较大提升空间'
for paragraph in box.text_frame.paragraphs:
    for run in paragraph.runs:
        run.font.size = Pt(14)
        run.font.color.rgb = RGBColor(0x1E, 0x3A, 0x8A)

slide.shapes.add_picture(PHOTO, Inches(8.45), Inches(3.0), width=Inches(4.2), height=Inches(2.7))

connector = slide.shapes.add_connector(MSO_CONNECTOR.STRAIGHT, Inches(0.8), Inches(4.75), Inches(7.3), Inches(4.75))
connector.line.color.rgb = RGBColor(0x0F, 0x76, 0x6E)
connector.line.width = Pt(2.25)
connector.line.dash_style = 4  # dash

tb = slide.shapes.add_textbox(Inches(0.8), Inches(5.0), Inches(7.2), Inches(1.4))
tf = tb.text_frame
tf.word_wrap = True
p = tf.paragraphs[0]
r1 = p.add_run()
r1.text = '下一步行动：'
r1.font.bold = True
r1.font.size = Pt(17)
r1.font.color.rgb = RGBColor(0x1D, 0x4E, 0xD8)
r2 = p.add_run()
r2.text = '复制华东标杆打法，推出面向中小客户的标准化套餐，并建立周度销售漏斗复盘机制。'
r2.font.size = Pt(15)
r2.font.color.rgb = RGBColor(0x33, 0x41, 0x55)

# Slide 4: Two Content layout
slide = prs.slides.add_slide(prs.slide_layouts[3])
slide.shapes.title.text = '三、机会与挑战'
left_body = slide.placeholders[1]
left_body.text_frame.text = '增长机会'
left_body.text_frame.paragraphs[0].level = 0
for text in ['重点行业标杆案例落地', '自助服务体系逐步完善', '生态伙伴合作空间扩大']:
    p = left_body.text_frame.add_paragraph()
    p.text = text
    p.level = 1
right_body = slide.placeholders[2]
right_body.text_frame.text = '主要挑战'
right_body.text_frame.paragraphs[0].level = 0
for text in ['客户需求日益多样化', '交付资源仍需统筹优化', '数据安全合规要求提高']:
    p = right_body.text_frame.add_paragraph()
    p.text = text
    p.level = 1

# Slide 5: Blank layout with chart + cropped picture + freeform-like shapes
slide = prs.slides.add_slide(prs.slide_layouts[6])
title_box = slide.shapes.add_textbox(Inches(0.7), Inches(0.45), Inches(9.0), Inches(0.7))
tp = title_box.text_frame.paragraphs[0]
tr = tp.add_run()
tr.text = '四、季度收入趋势'
tr.font.size = Pt(30)
tr.font.bold = True
tr.font.color.rgb = RGBColor(0x0F, 0x17, 0x2A)

chart_data = CategoryChartData()
chart_data.categories = ['Q1', 'Q2', 'Q3', 'Q4']
chart_data.add_series('收入（万元）', (860, 940, 1080, 1260))
chart = slide.shapes.add_chart(XL_CHART_TYPE.COLUMN_CLUSTERED, Inches(6.6), Inches(1.45), Inches(5.9), Inches(3.9), chart_data).chart
chart.has_legend = True
chart.legend.position = XL_LEGEND_POSITION.BOTTOM
chart.legend.include_in_layout = False

pic = slide.shapes.add_picture(PHOTO, Inches(0.8), Inches(1.55), width=Inches(5.3), height=Inches(3.3))
pic.crop_left = 0.08
pic.crop_right = 0.08
pic.crop_top = 0.04
pic.crop_bottom = 0.04

note = slide.shapes.add_shape(MSO_SHAPE.OVAL, Inches(1.1), Inches(5.55), Inches(1.15), Inches(1.15))
note.fill.solid()
note.fill.fore_color.rgb = RGBColor(0xFE, 0xF3, 0xC7)
note.line.color.rgb = RGBColor(0xF5, 0x9E, 0x0B)
note.text_frame.text = '90%'
for paragraph in note.text_frame.paragraphs:
    for run in paragraph.runs:
        run.font.bold = True
        run.font.size = Pt(20)
        run.font.color.rgb = RGBColor(0x92, 0x40, 0x0E)

arrow = slide.shapes.add_shape(MSO_SHAPE.RIGHT_ARROW, Inches(2.65), Inches(5.88), Inches(1.9), Inches(0.5))
arrow.fill.solid()
arrow.fill.fore_color.rgb = RGBColor(0x25, 0x63, 0xEB)
arrow.line.fill.background()

kpi = slide.shapes.add_textbox(Inches(2.65), Inches(6.35), Inches(5.0), Inches(0.55))
kp = kpi.text_frame.paragraphs[0]
kr = kp.add_run()
kr.text = '季度收入持续增长，全年目标达成率 96%'
kr.font.size = Pt(14)
kr.font.color.rgb = RGBColor(0x47, 0x55, 0x69)

# Slide 5 extras: gradient-filled rounded rectangle and a grouped pair of shapes
badge = slide.shapes.add_shape(MSO_SHAPE.ROUNDED_RECTANGLE, Inches(10.15), Inches(0.52), Inches(2.4), Inches(0.62))
badge.fill.gradient()
badge.fill.gradient_angle = 35.0
stops = badge.fill.gradient_stops
stops[0].color.rgb = RGBColor(0x25, 0x63, 0xEB)
stops[0].position = 0.0
stops[1].color.rgb = RGBColor(0x0F, 0x76, 0x6E)
stops[1].position = 1.0
badge.line.fill.background()
badge.text_frame.text = '渐变标签'
for paragraph in badge.text_frame.paragraphs:
    for run in paragraph.runs:
        run.font.size = Pt(14)
        run.font.bold = True
        run.font.color.rgb = RGBColor(0xFF, 0xFF, 0xFF)

group = slide.shapes.add_group_shape()
g1 = group.shapes.add_shape(MSO_SHAPE.ROUNDED_RECTANGLE, Inches(8.1), Inches(5.62), Inches(1.65), Inches(1.02))
g1.fill.solid()
g1.fill.fore_color.rgb = RGBColor(0xDC, 0xFC, 0xD7)
g1.line.color.rgb = RGBColor(0x16, 0xA3, 0x4A)
g1.text_frame.text = '组织保障'
for paragraph in g1.text_frame.paragraphs:
    for run in paragraph.runs:
        run.font.size = Pt(15)
        run.font.bold = True
        run.font.color.rgb = RGBColor(0x16, 0x65, 0x34)

g2 = group.shapes.add_shape(MSO_SHAPE.ROUNDED_RECTANGLE, Inches(9.95), Inches(5.62), Inches(1.65), Inches(1.02))
g2.fill.solid()
g2.fill.fore_color.rgb = RGBColor(0xE0, 0xF2, 0xFE)
g2.line.color.rgb = RGBColor(0x02, 0x84, 0xC7)
g2.text_frame.text = '机制保障'
for paragraph in g2.text_frame.paragraphs:
    for run in paragraph.runs:
        run.font.size = Pt(15)
        run.font.bold = True
        run.font.color.rgb = RGBColor(0x07, 0x59, 0x85)

prs.core_properties.title = '季度经营分析报告'
prs.core_properties.author = 'Attachment Preview Tests'
prs.save(OUT)
print('template.pptx written', os.path.getsize(OUT))
