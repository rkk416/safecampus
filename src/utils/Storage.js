
const STORAGE_KEY = 'safecampus_reports';

export function getReports() {
    try {
        const reports = JSON.parse(
            localStorage.getItem(STORAGE_KEY)
        );

        return Array.isArray(reports) ? reports : [];
    } catch {
        return [];
    }
}

export function saveReport(report) {
    const reports = getReports();

    const updatedReports = [report, ...reports];

    localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify(updatedReports)
    );

    return updatedReports;
}

export function updateReport(reportId, changes) {
    const reports = getReports();

    const updatedReports = reports.map((report) =>
        report.id === reportId
            ? { ...report, ...changes }
            : report
    );

    localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify(updatedReports)
    );

    return updatedReports;
}
