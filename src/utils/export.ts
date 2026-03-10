import type { Transaction, Category, Stats } from '@/types'
import jsPDF from 'jspdf'
import PptxGenJS from 'pptxgenjs'

// ============ CSV 导出 ============
export function exportCSV(transactions: Transaction[], categories: Category[]) {
  const categoryMap = new Map(categories.map((c) => [String(c.id), c]))

  const headers = ['日期', '类型', '分类', '金额', '备注']
  const rows = transactions.map((t) => {
    const cat = categoryMap.get(t.categoryId)
    return [
      new Date(t.date).toLocaleDateString('zh-CN'),
      t.type === 'income' ? '收入' : '支出',
      cat?.name || '未知',
      t.amount.toFixed(2),
      t.note,
    ]
  })

  const csvContent = [headers, ...rows].map((row) => row.map((cell) => `"${cell}"`).join(',')).join('\n')

  const BOM = '\uFEFF'
  const blob = new Blob([BOM + csvContent], { type: 'text/csv;charset=utf-8;' })
  downloadBlob(blob, `记账数据_${formatDate()}.csv`)
}

// ============ PDF 导出 ============
export async function exportPDF(transactions: Transaction[], categories: Category[], stats: Stats | null) {
  const doc = new jsPDF('p', 'mm', 'a4')
  const categoryMap = new Map(categories.map((c) => [String(c.id), c]))
  const pageWidth = 210
  let y = 20

  // 标题
  doc.setFontSize(20)
  doc.setTextColor(99, 102, 241)
  doc.text('Expense Summary Report', pageWidth / 2, y, { align: 'center' })
  y += 10
  doc.setFontSize(10)
  doc.setTextColor(150, 150, 150)
  doc.text(`Generated: ${new Date().toLocaleDateString('zh-CN')}`, pageWidth / 2, y, { align: 'center' })
  y += 15

  if (stats) {
    // 收支概览
    doc.setFontSize(14)
    doc.setTextColor(50, 50, 50)
    doc.text('Overview', 20, y)
    y += 8

    doc.setFontSize(11)
    doc.setTextColor(16, 185, 129)
    doc.text(`Income: ${stats.totalIncome.toFixed(2)}`, 20, y)
    doc.setTextColor(244, 63, 94)
    doc.text(`Expense: ${stats.totalExpense.toFixed(2)}`, 90, y)
    doc.setTextColor(50, 50, 50)
    doc.text(`Balance: ${stats.balance.toFixed(2)}`, 160, y)
    y += 12

    // 分类统计
    doc.setFontSize(14)
    doc.text('Category Ranking', 20, y)
    y += 8

    doc.setFontSize(10)
    for (const cat of stats.categoryStats.slice(0, 10)) {
      doc.setTextColor(80, 80, 80)
      doc.text(cat.categoryName, 25, y)
      doc.text(`${cat.amount.toFixed(2)}`, 80, y)
      doc.text(`${cat.percentage.toFixed(1)}%`, 120, y)
      doc.text(`${cat.count} txns`, 150, y)

      // 进度条
      doc.setFillColor(230, 230, 230)
      doc.rect(25, y + 2, 100, 2, 'F')
      doc.setFillColor(99, 102, 241)
      doc.rect(25, y + 2, cat.percentage, 2, 'F')
      y += 10

      if (y > 270) {
        doc.addPage()
        y = 20
      }
    }
    y += 5

    // 明细列表
    doc.setFontSize(14)
    doc.setTextColor(50, 50, 50)
    doc.text('Recent Transactions (Top 50)', 20, y)
    y += 8

    doc.setFontSize(9)
    doc.setTextColor(100, 100, 100)
    doc.text('Date', 20, y)
    doc.text('Category', 55, y)
    doc.text('Amount', 90, y)
    doc.text('Type', 120, y)
    doc.text('Note', 140, y)
    y += 5

    doc.setDrawColor(200, 200, 200)
    doc.line(20, y, 190, y)
    y += 3

    for (const t of transactions.slice(0, 50)) {
      const cat = categoryMap.get(t.categoryId)
      doc.setTextColor(80, 80, 80)
      doc.text(new Date(t.date).toLocaleDateString('zh-CN'), 20, y)
      doc.text(cat?.name || 'Unknown', 55, y)
      if (t.type === 'expense') doc.setTextColor(244, 63, 94)
      else doc.setTextColor(16, 185, 129)
      doc.text(`${t.amount.toFixed(2)}`, 90, y)
      doc.setTextColor(80, 80, 80)
      doc.text(t.type === 'income' ? 'Income' : 'Expense', 120, y)
      doc.text(t.note.substring(0, 15), 140, y)
      y += 6

      if (y > 280) {
        doc.addPage()
        y = 20
      }
    }
  }

  doc.save(`expense_report_${formatDate()}.pdf`)
}

// ============ PPT 导出 ============
export async function exportPPT(transactions: Transaction[], _categories: Category[], stats: Stats | null) {
  const pptx = new PptxGenJS()
  pptx.layout = 'LAYOUT_16x9'

  const titleColor = '6366f1'

  // Slide 1: 封面
  const slide1 = pptx.addSlide()
  slide1.background = { fill: 'f0f2f5' }
  slide1.addText('Expense Summary Report', {
    x: 1, y: 1.5, w: 8, h: 1.5,
    fontSize: 36, fontFace: 'Arial',
    color: titleColor, align: 'center', bold: true,
  })
  slide1.addText(new Date().toLocaleDateString('zh-CN'), {
    x: 1, y: 3, w: 8, h: 0.5,
    fontSize: 14, color: '999999', align: 'center',
  })

  if (!stats) {
    await pptx.writeFile({ fileName: `expense_report_${formatDate()}.pptx` })
    return
  }

  // Slide 2: 收支概览
  const slide2 = pptx.addSlide()
  slide2.background = { fill: 'ffffff' }
  slide2.addText('Overview', {
    x: 0.5, y: 0.3, w: 9, h: 0.6,
    fontSize: 24, color: titleColor, bold: true,
  })

  const overviewData = [
    { label: 'Income', value: `¥${stats.totalIncome.toFixed(2)}`, color: '10b981' },
    { label: 'Expense', value: `¥${stats.totalExpense.toFixed(2)}`, color: 'f43f5e' },
    { label: 'Balance', value: `¥${stats.balance.toFixed(2)}`, color: stats.balance >= 0 ? '10b981' : 'f43f5e' },
  ]

  overviewData.forEach((item, i) => {
    const xPos = 0.8 + i * 3
    slide2.addShape(pptx.ShapeType.roundRect, {
      x: xPos, y: 1.5, w: 2.5, h: 2,
      fill: { color: 'f8f9fa' }, rectRadius: 0.2,
      shadow: { type: 'outer', blur: 6, offset: 2, color: '00000020' },
    })
    slide2.addText(item.label, {
      x: xPos, y: 1.8, w: 2.5, h: 0.4,
      fontSize: 14, color: '666666', align: 'center',
    })
    slide2.addText(item.value, {
      x: xPos, y: 2.3, w: 2.5, h: 0.6,
      fontSize: 22, color: item.color, align: 'center', bold: true,
    })
  })

  // Slide 3: Top 5 消费分类
  const slide3 = pptx.addSlide()
  slide3.background = { fill: 'ffffff' }
  slide3.addText('Top 5 Categories', {
    x: 0.5, y: 0.3, w: 9, h: 0.6,
    fontSize: 24, color: titleColor, bold: true,
  })

  const top5 = stats.categoryStats.slice(0, 5)
  const tableRows: PptxGenJS.TableRow[] = [
    [
      { text: 'Rank', options: { bold: true, color: 'ffffff', fill: { color: titleColor } } },
      { text: 'Category', options: { bold: true, color: 'ffffff', fill: { color: titleColor } } },
      { text: 'Amount', options: { bold: true, color: 'ffffff', fill: { color: titleColor } } },
      { text: 'Percentage', options: { bold: true, color: 'ffffff', fill: { color: titleColor } } },
      { text: 'Count', options: { bold: true, color: 'ffffff', fill: { color: titleColor } } },
    ],
    ...top5.map((cat, i) => [
      { text: `${i + 1}`, options: { align: 'center' as const } },
      { text: `${cat.categoryIcon} ${cat.categoryName}` },
      { text: `¥${cat.amount.toFixed(2)}`, options: { color: 'f43f5e' } },
      { text: `${cat.percentage.toFixed(1)}%` },
      { text: `${cat.count}` },
    ]),
  ]

  slide3.addTable(tableRows, {
    x: 0.8, y: 1.2, w: 8.4,
    fontSize: 13,
    border: { type: 'solid', pt: 0.5, color: 'e5e7eb' },
    rowH: 0.5,
    colW: [1, 2.5, 2, 1.5, 1.4],
  })

  // Slide 4: 总结
  const slide4 = pptx.addSlide()
  slide4.background = { fill: 'f0f2f5' }
  slide4.addText('Summary', {
    x: 1, y: 0.5, w: 8, h: 0.8,
    fontSize: 28, color: titleColor, align: 'center', bold: true,
  })

  const topCategory = stats.categoryStats[0]
  const summaryLines = [
    `Total ${transactions.length} transactions recorded`,
    `Income ¥${stats.totalIncome.toFixed(2)}, Expense ¥${stats.totalExpense.toFixed(2)}`,
    `${stats.balance >= 0 ? 'Surplus' : 'Deficit'} ¥${Math.abs(stats.balance).toFixed(2)}`,
    topCategory ? `Top category: ${topCategory.categoryName} (¥${topCategory.amount.toFixed(2)})` : '',
  ].filter(Boolean)

  summaryLines.forEach((line, i) => {
    slide4.addText(line, {
      x: 1.5, y: 1.8 + i * 0.7, w: 7, h: 0.5,
      fontSize: 16, color: '555555', align: 'center',
    })
  })

  await pptx.writeFile({ fileName: `expense_report_${formatDate()}.pptx` })
}

// ============ Helper ============
function formatDate(): string {
  return new Date().toISOString().split('T')[0]
}

function downloadBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  a.click()
  URL.revokeObjectURL(url)
}
