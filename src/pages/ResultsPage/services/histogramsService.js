class HistogramsService {
    // Форматирование данных для таблицы
    formatHistogramsForTable(histogramsData) {
        if (!histogramsData || !histogramsData.data) {
            return {
                dates: [],
                totals: [],
                risks: []
            };
        }

        const totalData = histogramsData.data.find(d => d.histogramType === 'totalDocuments');
        const riskData = histogramsData.data.find(d => d.histogramType === 'riskFactors');

        const dates = totalData?.data?.map(item => {
            const date = new Date(item.date);
            return date.toLocaleDateString('ru-RU', {
                day: '2-digit',
                month: '2-digit',
                year: 'numeric'
            });
        }) || [];

        const totals = totalData?.data?.map(item => item.value) || [];
        const risks = riskData?.data?.map(item => item.value) || [];

        // Ограничиваем количество колонок для лучшего отображения
        const maxColumns = 10;
        if (dates.length > maxColumns) {
            // Берем первые и последние даты
            const firstHalf = Math.ceil(maxColumns / 2);
            const secondHalf = maxColumns - firstHalf;
            
            return {
                dates: [
                    ...dates.slice(0, firstHalf),
                    '...',
                    ...dates.slice(-secondHalf)
                ],
                totals: [
                    ...totals.slice(0, firstHalf),
                    '...',
                    ...totals.slice(-secondHalf)
                ],
                risks: [
                    ...risks.slice(0, firstHalf),
                    '...',
                    ...risks.slice(-secondHalf)
                ]
            };
        }

        return { dates, totals, risks };
    }

    // Расчет общей статистики
    calculateSummary(histogramsData) {
        if (!histogramsData || !histogramsData.data) {
            return {
                totalDocuments: 0,
                riskDocuments: 0,
                riskPercentage: 0
            };
        }

        const totalData = histogramsData.data.find(d => d.histogramType === 'totalDocuments');
        const riskData = histogramsData.data.find(d => d.histogramType === 'riskFactors');

        const totalDocuments = totalData?.data?.reduce((sum, item) => sum + item.value, 0) || 0;
        const riskDocuments = riskData?.data?.reduce((sum, item) => sum + item.value, 0) || 0;
        const riskPercentage = totalDocuments > 0 ? 
            Math.round((riskDocuments / totalDocuments) * 100) : 0;

        return {
            totalDocuments,
            riskDocuments,
            riskPercentage
        };
    }

    // Генерация мок данных для тестирования
    generateMockHistograms(dateRange = 10) {
        const today = new Date();
        const dates = [];
        const totals = [];
        const risks = [];

        for (let i = dateRange - 1; i >= 0; i--) {
            const date = new Date(today);
            date.setDate(date.getDate() - i);
            
            dates.push(date.toLocaleDateString('ru-RU'));
            totals.push(Math.floor(Math.random() * 20) + 5);
            risks.push(Math.floor(Math.random() * 5));
        }

        return {
            data: [
                {
                    histogramType: 'totalDocuments',
                    data: dates.map((date, index) => ({
                        date,
                        value: totals[index]
                    }))
                },
                {
                    histogramType: 'riskFactors',
                    data: dates.map((date, index) => ({
                        date,
                        value: risks[index]
                    }))
                }
            ],
            searchInfo: {
                totalDocuments: totals.reduce((a, b) => a + b, 0),
                riskDocuments: risks.reduce((a, b) => a + b, 0),
                dateRange: {
                    start: dates[0],
                    end: dates[dates.length - 1]
                }
            }
        };
    }
}

export const histogramsService = new HistogramsService();