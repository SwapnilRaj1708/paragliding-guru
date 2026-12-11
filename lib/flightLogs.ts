/**
 * Optional flight-log uploads on the pilot application form.
 * Shared by the browser form and the API route. Pure functions only — no
 * Node APIs here, because this module is imported by client components.
 * (Server-only content checks live in ./flightLogs.server.ts.)
 */

export const FLIGHT_LOG_EXTENSIONS = ["igc", "gpx", "kml", "kmz", "csv"] as const;
export type FlightLogExtension = (typeof FLIGHT_LOG_EXTENSIONS)[number];

export const FLIGHT_LOG_MAX_FILES = 3;
/** Kept under Vercel's 4.5 MB request-body limit for serverless functions. */
export const FLIGHT_LOG_MAX_TOTAL_BYTES = 4 * 1024 * 1024;

/** Value for the file picker's `accept` attribute. */
export const FLIGHT_LOG_ACCEPT = FLIGHT_LOG_EXTENSIONS.map((ext) => `.${ext}`).join(",");

export function fileExtension(fileName: string): string {
	const dot = fileName.lastIndexOf(".");
	return dot === -1 ? "" : fileName.slice(dot + 1).toLowerCase();
}

export function isFlightLogExtension(ext: string): ext is FlightLogExtension {
	return (FLIGHT_LOG_EXTENSIONS as readonly string[]).includes(ext);
}

export function formatFileSize(bytes: number): string {
	if (bytes < 1024) return `${bytes} B`;
	if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
	return `${(bytes / (1024 * 1024)).toFixed(1).replace(/\.0$/, "")} MB`;
}

/** Checks the number, type and total size of the chosen files. null = OK. */
export function validateFlightLogs(
	files: readonly { name: string; size: number }[],
): string | null {
	if (files.length > FLIGHT_LOG_MAX_FILES) {
		return `You can upload up to ${FLIGHT_LOG_MAX_FILES} files.`;
	}
	for (const file of files) {
		if (!isFlightLogExtension(fileExtension(file.name))) {
			return `"${file.name}" isn't a supported file. Use IGC, GPX, KML, KMZ or CSV.`;
		}
		if (file.size === 0) {
			return `"${file.name}" is empty.`;
		}
	}
	const total = files.reduce((sum, file) => sum + file.size, 0);
	if (total > FLIGHT_LOG_MAX_TOTAL_BYTES) {
		return `Files add up to ${formatFileSize(total)}. The limit is ${formatFileSize(FLIGHT_LOG_MAX_TOTAL_BYTES)} in total.`;
	}
	return null;
}
