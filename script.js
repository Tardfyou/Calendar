// 计划表应用 - 使用localStorage保存数据
class ScheduleManager {
    constructor() {
        this.storageKey = 'schedule_data';
        this.scheduleCells = document.querySelectorAll('.schedule-cell');
        this.init();
    }

    // 初始化应用
    init() {
        this.loadData();
        this.bindEvents();
        this.showWelcomeMessage();
    }

    // 初始化禁用单元格
    initializeDisabledCells() {
        // 不再自动填充星期标签，让单元格保持空状态
        // 用户可以自由编辑所有单元格
        const disabledCells = document.querySelectorAll('.schedule-cell.disabled');
        disabledCells.forEach(cell => {
            cell.classList.add('empty');
        });
    }

    // 绑定事件
    bindEvents() {
        // 监听所有可编辑的单元格变化（包括所有星期的单元格）
        const allEditableCells = document.querySelectorAll('.schedule-cell[contenteditable="true"]');
        allEditableCells.forEach(cell => {
            cell.addEventListener('input', (e) => this.handleCellInput(e));
            cell.addEventListener('blur', (e) => this.handleCellBlur(e));
            cell.addEventListener('focus', (e) => this.handleCellFocus(e));
        });

        // 绑定导入导出按钮事件
        const exportBtn = document.getElementById('export-btn');
        const importFile = document.getElementById('import-file');

        if (exportBtn) {
            exportBtn.addEventListener('click', () => this.exportData());
        }

        if (importFile) {
            importFile.addEventListener('change', (e) => {
                const file = e.target.files[0];
                if (file) {
                    this.importData(file);
                    // 重置file input
                    e.target.value = '';
                }
            });
        }

        // 监听键盘事件
        document.addEventListener('keydown', (e) => this.handleKeyboard(e));
    }

    // 处理单元格输入
    handleCellInput(event) {
        const cell = event.target;
        this.saveData();
        this.showSaveIndicator();
    }

    // 处理单元格失去焦点
    handleCellBlur(event) {
        const cell = event.target;
        // 根据单元格类型处理
        if (cell.classList.contains('editable')) {
            // editable单元格：如果为空显示提示
            if (!cell.textContent.trim()) {
                cell.classList.add('empty');
            } else {
                cell.classList.remove('empty');
            }
        } else if (cell.classList.contains('disabled')) {
            // disabled单元格：保持空状态，不自动填充标签
            // 只有在初始化或清空操作时才显示标签
            if (!cell.textContent.trim()) {
                cell.classList.add('empty');
            } else {
                cell.classList.remove('empty');
            }
        }
        this.saveData();
    }

    // 处理单元格获得焦点
    handleCellFocus(event) {
        const cell = event.target;
        // 对于editable单元格，移除empty类
        if (cell.classList.contains('editable')) {
            cell.classList.remove('empty');
        }
        // disabled单元格保持原样，不移除empty类（因为它可能显示星期标签）
    }

    // 处理键盘事件
    handleKeyboard(event) {
        // Ctrl/Cmd + S 保存
        if ((event.ctrlKey || event.metaKey) && event.key === 's') {
            event.preventDefault();
            this.saveData();
            this.showSaveIndicator('手动保存完成');
        }

        // Ctrl/Cmd + L 清空所有数据
        if ((event.ctrlKey || event.metaKey) && event.key === 'l') {
            event.preventDefault();
            if (confirm('确定要清空所有计划数据吗？')) {
                this.clearAllData();
            }
        }
    }

    // 保存数据到localStorage
    saveData() {
        const data = {};

        // 保存所有可编辑的单元格数据（所有星期的所有单元格）
        const allEditableCells = document.querySelectorAll('.schedule-cell[contenteditable="true"]');
        allEditableCells.forEach(cell => {
            const day = cell.dataset.day;
            const period = cell.dataset.period;
            const content = cell.textContent.trim();

            if (!data[day]) {
                data[day] = {};
            }

            data[day][period] = content;
        });

        localStorage.setItem(this.storageKey, JSON.stringify(data));
    }

    // 从localStorage加载数据
    loadData() {
        try {
            const savedData = localStorage.getItem(this.storageKey);
            if (savedData) {
                const data = JSON.parse(savedData);

                // 加载所有可编辑单元格的数据（包括editable和disabled类的）
                const allEditableCells = document.querySelectorAll('.schedule-cell[contenteditable="true"]');
                allEditableCells.forEach(cell => {
                    const day = cell.dataset.day;
                    const period = cell.dataset.period;

                    if (data[day] && data[day][period]) {
                        cell.textContent = data[day][period];
                        cell.classList.remove('empty');
                    } else {
                        // 如果没有保存的数据，所有单元格都保持空状态
                        cell.classList.add('empty');
                    }
                });

            } else {
                // 首次使用，设置单元格状态
                const allEditableCells = document.querySelectorAll('.schedule-cell[contenteditable="true"]');
                allEditableCells.forEach(cell => {
                    // 所有单元格都保持空状态
                    cell.classList.add('empty');
                });
            }
        } catch (error) {
            console.error('加载数据时出错:', error);
            this.showMessage('数据加载失败，使用默认设置');
        }
    }

    // 清空所有数据
    clearAllData() {
        localStorage.removeItem(this.storageKey);

        // 重置所有可编辑单元格
        const allEditableCells = document.querySelectorAll('.schedule-cell[contenteditable="true"]');
        allEditableCells.forEach(cell => {
            // 所有单元格都清空内容，保持空状态
            cell.textContent = '';
            cell.classList.add('empty');
        });

        this.showMessage('所有数据已清空');
    }

    // 显示保存指示器
    showSaveIndicator(message = '自动保存') {
        // 移除现有的指示器
        const existingIndicator = document.querySelector('.save-indicator');
        if (existingIndicator) {
            existingIndicator.remove();
        }

        // 创建新的指示器
        const indicator = document.createElement('div');
        indicator.className = 'save-indicator';
        indicator.textContent = message;
        indicator.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            background: rgba(76, 175, 80, 0.9);
            color: white;
            padding: 8px 16px;
            border-radius: 20px;
            font-size: 14px;
            z-index: 1000;
            animation: fadeInOut 2s ease-in-out;
        `;

        document.body.appendChild(indicator);

        // 2秒后自动移除
        setTimeout(() => {
            if (indicator.parentNode) {
                indicator.remove();
            }
        }, 2000);
    }

    // 显示消息
    showMessage(message, type = 'info') {
        const colors = {
            info: 'rgba(33, 150, 243, 0.9)',
            success: 'rgba(76, 175, 80, 0.9)',
            warning: 'rgba(255, 152, 0, 0.9)',
            error: 'rgba(244, 67, 54, 0.9)'
        };

        const indicator = document.createElement('div');
        indicator.className = 'message-indicator';
        indicator.textContent = message;
        indicator.style.cssText = `
            position: fixed;
            top: 20px;
            left: 50%;
            transform: translateX(-50%);
            background: ${colors[type]};
            color: white;
            padding: 12px 24px;
            border-radius: 25px;
            font-size: 16px;
            z-index: 1000;
            animation: fadeInOut 3s ease-in-out;
            box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
        `;

        document.body.appendChild(indicator);

        setTimeout(() => {
            if (indicator.parentNode) {
                indicator.remove();
            }
        }, 3000);
    }

    // 显示欢迎消息
    showWelcomeMessage() {
        setTimeout(() => {
            this.showMessage('计划表已就绪！点击单元格开始编辑', 'success');
        }, 500);
    }

    // 导出数据（JSON格式）
    exportData() {
        const data = localStorage.getItem(this.storageKey);
        if (data) {
            const blob = new Blob([data], { type: 'application/json' });
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = 'schedule_backup.json';
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
            URL.revokeObjectURL(url);
            this.showMessage('数据已导出', 'success');
        } else {
            this.showMessage('没有数据可导出', 'warning');
        }
    }

    // 导入数据
    importData(file) {
        const reader = new FileReader();
        reader.onload = (e) => {
            try {
                const data = JSON.parse(e.target.result);
                localStorage.setItem(this.storageKey, JSON.stringify(data));
                this.loadData();
                this.showMessage('数据导入成功', 'success');
            } catch (error) {
                this.showMessage('数据导入失败：文件格式错误', 'error');
            }
        };
        reader.readAsText(file);
    }
}

// 添加CSS动画
const style = document.createElement('style');
style.textContent = `
    @keyframes fadeInOut {
        0% { opacity: 0; transform: translateY(-10px); }
        10% { opacity: 1; transform: translateY(0); }
        90% { opacity: 1; transform: translateY(0); }
        100% { opacity: 0; transform: translateY(-10px); }
    }

    .schedule-cell.empty {
        color: #999;
        font-style: italic;
    }

    .schedule-cell:focus {
        animation: none;
    }
`;
document.head.appendChild(style);

// 初始化应用
document.addEventListener('DOMContentLoaded', () => {
    new ScheduleManager();
});
