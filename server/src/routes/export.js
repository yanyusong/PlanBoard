import { Router } from 'express';
import ExcelJS from 'exceljs';

export default function exportRouter(db) {
  const router = Router();

  router.get('/excel', async (req, res) => {
    try {
      const tasks = db.prepare(`
        SELECT
          t.*,
          p.name as project_name,
          p.color as project_color,
          m.name as assignee_name,
          dt.title as depends_on_title,
          dp.name as depends_on_project
        FROM tasks t
        JOIN projects p ON t.project_id = p.id
        LEFT JOIN team_members m ON t.assignee_id = m.id
        LEFT JOIN tasks dt ON t.depends_on = dt.id
        LEFT JOIN projects dp ON dt.project_id = dp.id
        ORDER BY p.name, t.sort_order
      `).all();

      const tasksByMember = db.prepare(`
        SELECT
          t.*,
          p.name as project_name,
          p.color as project_color,
          m.name as assignee_name,
          m.avatar_color as member_avatar_color,
          dt.title as depends_on_title,
          dp.name as depends_on_project
        FROM tasks t
        JOIN projects p ON t.project_id = p.id
        LEFT JOIN team_members m ON t.assignee_id = m.id
        LEFT JOIN tasks dt ON t.depends_on = dt.id
        LEFT JOIN projects dp ON dt.project_id = dp.id
        ORDER BY COALESCE(m.name, '未分配'), t.start_date
      `).all();

      const workbook = new ExcelJS.Workbook();
      workbook.creator = '项目管理工具';
      workbook.created = new Date();

      // --- Sheet 1: 项目总览 ---
      const sheet1 = workbook.addWorksheet('项目总览', {
        properties: { tabColor: { argb: '3B82F6' } },
      });

      const projectHeaders = ['项目', '任务名称', '负责人', '优先级', '状态', '开始日期', '结束日期', '天数', '前置任务', '任务详情'];
      sheet1.addRow(projectHeaders);

      const headerRow1 = sheet1.getRow(1);
      headerRow1.font = { bold: true, color: { argb: 'FFFFFF' }, size: 11 };
      headerRow1.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: '4472C4' } };
      headerRow1.alignment = { vertical: 'middle', horizontal: 'center' };

      const priorityMap = { high: '高', medium: '中', low: '低' };
      const statusMap = { pending: '进行中', completed: '已完成' };

      let currentProject = '';
      let projectFillColor = null;

      for (const task of tasks) {
        if (task.project_name !== currentProject) {
          currentProject = task.project_name;
          projectFillColor = task.project_color || 'E2E8F0';
        }

        const startDays = Math.ceil((new Date(task.end_date) - new Date(task.start_date)) / (1000 * 60 * 60 * 24)) + 1;

        const row = sheet1.addRow([
          task.project_name,
          task.title,
          task.assignee_name || '未分配',
          priorityMap[task.priority] || task.priority,
          statusMap[task.status] || task.status,
          task.start_date,
          task.end_date,
          startDays,
          task.depends_on_title
            ? (task.depends_on_project ? `[${task.depends_on_project}] ${task.depends_on_title}` : task.depends_on_title)
            : '-',
          task.description || '',
        ]);

        row.alignment = { vertical: 'middle', wrapText: true };
        row.font = { size: 11 };
        // Alternate project row background
        if (projectFillColor) {
          const argb = projectFillColor.startsWith('#') ? 'FF' + projectFillColor.slice(1) : projectFillColor;
          row.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: argb + '33' } };
        }
      }

      // Auto column widths for sheet 1
      sheet1.columns.forEach((col, i) => {
        let maxLen = 10;
        sheet1.eachRow({ includeEmpty: true }, (row) => {
          const cell = row.getCell(i + 1);
          const len = cell.value ? String(cell.value).length : 0;
          if (len > maxLen) maxLen = len;
        });
        col.width = Math.min(maxLen + 4, 40);
      });

      // --- Sheet 2: 团队排期 ---
      const sheet2 = workbook.addWorksheet('团队排期', {
        properties: { tabColor: { argb: '10B981' } },
      });

      const memberHeaders = ['负责人', '项目', '任务名称', '优先级', '状态', '开始日期', '结束日期', '天数', '前置任务', '任务详情'];
      sheet2.addRow(memberHeaders);

      const headerRow2 = sheet2.getRow(1);
      headerRow2.font = { bold: true, color: { argb: 'FFFFFF' }, size: 11 };
      headerRow2.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: '2E7D32' } };
      headerRow2.alignment = { vertical: 'middle', horizontal: 'center' };

      let currentMember = '';
      let memberRowColor = null;

      for (const task of tasksByMember) {
        const memberLabel = task.assignee_name || '未分配';
        if (memberLabel !== currentMember) {
          currentMember = memberLabel;
          memberRowColor = task.member_avatar_color || 'E2E8F0';
        }

        const startDays = Math.ceil((new Date(task.end_date) - new Date(task.start_date)) / (1000 * 60 * 60 * 24)) + 1;

        const row = sheet2.addRow([
          memberLabel,
          task.project_name,
          task.title,
          priorityMap[task.priority] || task.priority,
          statusMap[task.status] || task.status,
          task.start_date,
          task.end_date,
          startDays,
          task.depends_on_title
            ? (task.depends_on_project ? `[${task.depends_on_project}] ${task.depends_on_title}` : task.depends_on_title)
            : '-',
          task.description || '',
        ]);

        row.alignment = { vertical: 'middle', wrapText: true };
        row.font = { size: 11 };
        if (memberRowColor) {
          const argb = memberRowColor.startsWith('#') ? 'FF' + memberRowColor.slice(1) : memberRowColor;
          row.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: argb + '33' } };
        }
      }

      sheet2.columns.forEach((col, i) => {
        let maxLen = 10;
        sheet2.eachRow({ includeEmpty: true }, (row) => {
          const cell = row.getCell(i + 1);
          const len = cell.value ? String(cell.value).length : 0;
          if (len > maxLen) maxLen = len;
        });
        col.width = Math.min(maxLen + 4, 40);
      });

      // Generate and send
      const buffer = await workbook.xlsx.writeBuffer();
      const dateStr = new Date().toISOString().slice(0, 10).replace(/-/g, '');
      res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
      res.setHeader('Content-Disposition', `attachment; filename*=UTF-8''${encodeURIComponent(`项目进度_${dateStr}.xlsx`)}`);
      res.send(buffer);
    } catch (err) {
      console.error('Export error:', err);
      res.status(500).json({ error: '导出失败' });
    }
  });

  return router;
}
