/**
 * Pilot application form — used by courses that need prior flying experience
 * (e.g. XC Cross-Country, SIV). A course opts in via `applicationForm: "Pilot"`
 * in content/courses.json (editable in Pages CMS).
 *
 * Shared by the browser form (CoursesSection) and the API route
 * (app/api/apply-course) so both enforce exactly the same rules.
 */

export const APPLICATION_FORM_TYPES = ["Beginner", "Pilot"] as const;
export type ApplicationFormType = (typeof APPLICATION_FORM_TYPES)[number];

export function toApplicationFormType(value: unknown): ApplicationFormType {
	return value === "Pilot" ? "Pilot" : "Beginner";
}

export const wingCertifications = ["EN-A", "EN-B", "EN-C", "EN-D", "CCC"];

export const ippiLevels = [
	"None",
	"IPPI 1",
	"IPPI 2",
	"IPPI 3",
	"IPPI 4",
	"IPPI 5",
];

export type PilotFields = {
	totalHours: string;
	thermalHours: string;
	dynamicHours: string;
	sitesFlown: string;
	wingModel: string;
	wingCertification: string;
	equipment: string;
	ippiLevel: string;
	license: string;
	previousCourses: string;
	goals: string;
};

export const emptyPilotFields: PilotFields = {
	totalHours: "",
	thermalHours: "",
	dynamicHours: "",
	sitesFlown: "",
	wingModel: "",
	wingCertification: "",
	equipment: "",
	ippiLevel: "",
	license: "",
	previousCourses: "",
	goals: "",
};

/** Field labels, in the order they appear in the form and the email. */
export const pilotFieldLabels: Record<keyof PilotFields, string> = {
	totalHours: "Total flying hours",
	thermalHours: "Thermal flying hours",
	dynamicHours: "Dynamic / ridge soaring hours",
	sitesFlown: "Sites flown",
	wingModel: "Wing (make & model)",
	wingCertification: "Wing certification",
	equipment: "Harness, reserve & instruments",
	ippiLevel: "IPPI level",
	license: "License held",
	previousCourses: "Courses done at previous schools",
	goals: "What do you want to achieve from this course?",
};

/** Max characters accepted per field (anything longer is cut on the server). */
export const pilotFieldMaxLength: Record<keyof PilotFields, number> = {
	totalHours: 10,
	thermalHours: 10,
	dynamicHours: 10,
	sitesFlown: 2000,
	wingModel: 200,
	wingCertification: 20,
	equipment: 500,
	ippiLevel: 20,
	license: 300,
	previousCourses: 2000,
	goals: 5000,
};

const MAX_HOURS = 20000;

function parseHours(value: string): number | null {
	const trimmed = value.trim().replace(",", ".");
	if (!/^\d+(\.\d+)?$/.test(trimmed)) return null;
	const hours = Number.parseFloat(trimmed);
	return Number.isFinite(hours) ? hours : null;
}

function requireText(
	value: string,
	emptyMessage: string,
	minLength = 2,
): string | undefined {
	const trimmed = value.trim();
	if (!trimmed) return emptyMessage;
	if (trimmed.length < minLength) {
		return `Please enter at least ${minLength} characters.`;
	}
	return undefined;
}

/**
 * Returns an error message for every invalid pilot field (empty object = valid).
 */
export function validatePilotFields(
	form: PilotFields,
): Partial<Record<keyof PilotFields, string>> {
	const errors: Partial<Record<keyof PilotFields, string>> = {};

	const hourFields = ["totalHours", "thermalHours", "dynamicHours"] as const;
	const hours: Partial<Record<(typeof hourFields)[number], number>> = {};
	for (const key of hourFields) {
		if (!form[key].trim()) {
			errors[key] = "Required. Enter 0 if you have none.";
			continue;
		}
		const parsed = parseHours(form[key]);
		if (parsed === null) {
			errors[key] = "Enter the number of hours, e.g. 45 or 12.5.";
		} else if (parsed > MAX_HOURS) {
			errors[key] = "Please check this number.";
		} else {
			hours[key] = parsed;
		}
	}
	if (hours.totalHours !== undefined) {
		if (
			hours.thermalHours !== undefined &&
			hours.thermalHours > hours.totalHours
		) {
			errors.thermalHours = "Can't be more than your total flying hours.";
		}
		if (
			hours.dynamicHours !== undefined &&
			hours.dynamicHours > hours.totalHours
		) {
			errors.dynamicHours = "Can't be more than your total flying hours.";
		}
	}

	const sitesFlown = requireText(form.sitesFlown, "Please list the sites you have flown.");
	if (sitesFlown) errors.sitesFlown = sitesFlown;

	const wingModel = requireText(form.wingModel, "Please enter your wing's make and model.");
	if (wingModel) errors.wingModel = wingModel;

	if (!form.wingCertification) {
		errors.wingCertification = "Please select your wing's certification.";
	} else if (!wingCertifications.includes(form.wingCertification)) {
		errors.wingCertification = "Please select a valid option.";
	}

	const equipment = requireText(
		form.equipment,
		"Please describe your harness, reserve and instruments.",
	);
	if (equipment) errors.equipment = equipment;

	if (!form.ippiLevel) {
		errors.ippiLevel = "Please select your IPPI level.";
	} else if (!ippiLevels.includes(form.ippiLevel)) {
		errors.ippiLevel = "Please select a valid option.";
	}

	const license = requireText(
		form.license,
		'Required. Write "None" if you don\'t hold a license.',
	);
	if (license) errors.license = license;

	const previousCourses = requireText(
		form.previousCourses,
		'Required. Write "None" if you haven\'t trained at another school.',
	);
	if (previousCourses) errors.previousCourses = previousCourses;

	const goals = form.goals.trim();
	if (!goals) {
		errors.goals = "Please tell us what you want to achieve.";
	} else if (goals.length < 15) {
		errors.goals = "Please write at least 15 characters.";
	}

	return errors;
}
