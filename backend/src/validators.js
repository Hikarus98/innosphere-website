const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function getTrimmedString(value) {
  if (typeof value !== 'string') return '';
  return value.trim();
}

function isPlainObject(body) {
  return Boolean(body) && typeof body === 'object' && !Array.isArray(body);
}

export function validateMembershipPayload(body) {
  if (!isPlainObject(body)) {
    return { ok: false, error: 'Request body must be a JSON object.' };
  }

  const fullName = getTrimmedString(body.fullName);
  const email = getTrimmedString(body.email).toLowerCase();
  const department = getTrimmedString(body.department);
  const yearOfStudy = getTrimmedString(body.yearOfStudy);
  const preferredDomain = getTrimmedString(body.preferredDomain);
  const skills = getTrimmedString(body.skills);
  const motivation = getTrimmedString(body.motivation);

  if (
    !fullName ||
    !email ||
    !department ||
    !yearOfStudy ||
    !preferredDomain ||
    !skills ||
    !motivation
  ) {
    return { ok: false, error: 'All membership fields are required.' };
  }

  if (fullName.length < 2 || fullName.length > 100) {
    return { ok: false, error: 'Full name must be between 2 and 100 characters.' };
  }

  if (!EMAIL_PATTERN.test(email) || email.length > 254) {
    return { ok: false, error: 'Please provide a valid email address.' };
  }

  if (department.length < 2 || department.length > 100) {
    return { ok: false, error: 'Department must be between 2 and 100 characters.' };
  }

  if (yearOfStudy.length > 80) {
    return { ok: false, error: 'Year of study must be 80 characters or fewer.' };
  }

  if (preferredDomain.length > 100) {
    return { ok: false, error: 'Preferred domain must be 100 characters or fewer.' };
  }

  if (skills.length < 3 || skills.length > 500) {
    return { ok: false, error: 'Skills must be between 3 and 500 characters.' };
  }

  if (motivation.length < 15 || motivation.length > 2000) {
    return { ok: false, error: 'Motivation must be between 15 and 2000 characters.' };
  }

  return {
    ok: true,
    data: {
      fullName,
      email,
      department,
      yearOfStudy,
      preferredDomain,
      skills,
      motivation,
    },
  };
}

export function validateSubmissionPayload(body) {
  if (!isPlainObject(body)) {
    return { ok: false, error: 'Request body must be a JSON object.' };
  }

  const title = getTrimmedString(body.title);
  const summary = getTrimmedString(body.summary);
  const type = getTrimmedString(body.type) || 'Research Paper';
  const era = getTrimmedString(body.era) || 'Present';
  const domain = getTrimmedString(body.domain) || 'Research & Publications';
  const link = getTrimmedString(body.link);
  const author = getTrimmedString(body.author) || 'Student Researcher';

  if (!title || !summary) {
    return { ok: false, error: 'Title and summary are required.' };
  }

  if (title.length > 200) {
    return { ok: false, error: 'Title must be 200 characters or fewer.' };
  }

  if (summary.length > 5000) {
    return { ok: false, error: 'Summary must be 5000 characters or fewer.' };
  }

  if (link.length > 500) {
    return { ok: false, error: 'Link must be 500 characters or fewer.' };
  }

  return {
    ok: true,
    data: { type, era, domain, title, summary, link, author },
  };
}

export function validateReviewPayload(body) {
  if (!isPlainObject(body)) {
    return { ok: false, error: 'Request body must be a JSON object.' };
  }

  const decision = getTrimmedString(body.decision);
  const feedback = getTrimmedString(body.feedback);

  if (!['Approved', 'Rejected'].includes(decision)) {
    return { ok: false, error: 'Decision must be Approved or Rejected.' };
  }

  if (feedback.length > 2000) {
    return { ok: false, error: 'Feedback must be 2000 characters or fewer.' };
  }

  return { ok: true, data: { decision, feedback } };
}

export function validateTopicPayload(body) {
  if (!isPlainObject(body)) {
    return { ok: false, error: 'Request body must be a JSON object.' };
  }

  const title = getTrimmedString(body.title);
  const description = getTrimmedString(body.description);
  const era = getTrimmedString(body.era) || 'Present';
  const domain = getTrimmedString(body.domain) || 'Research & Publications';
  const author = getTrimmedString(body.author) || 'Admin';

  if (!title || !description) {
    return { ok: false, error: 'Topic title and description are required.' };
  }

  if (title.length > 200 || description.length > 3000) {
    return { ok: false, error: 'Topic title or description exceeds allowed length.' };
  }

  return { ok: true, data: { title, era, domain, description, author } };
}

export function validateEventPayload(body) {
  if (!isPlainObject(body)) {
    return { ok: false, error: 'Request body must be a JSON object.' };
  }

  const title = getTrimmedString(body.title);
  const date = getTrimmedString(body.date) || 'TBA';
  const venue = getTrimmedString(body.venue) || 'Campus Innovation Center';

  if (!title) {
    return { ok: false, error: 'Event title is required.' };
  }

  if (title.length > 200 || date.length > 100 || venue.length > 200) {
    return { ok: false, error: 'Event fields exceed allowed length.' };
  }

  return { ok: true, data: { title, date, venue } };
}

export function validateDiscussionPayload(body) {
  if (!isPlainObject(body)) {
    return { ok: false, error: 'Request body must be a JSON object.' };
  }

  const title = getTrimmedString(body.title);
  const bodyText = getTrimmedString(body.body);
  const domain = getTrimmedString(body.domain) || 'Skills & Collaboration';
  const category = getTrimmedString(body.category) || 'Discussion';
  const author = getTrimmedString(body.author) || 'Student Researcher';

  if (!title || !bodyText) {
    return { ok: false, error: 'Title and body are required.' };
  }

  if (title.length > 200 || bodyText.length > 5000) {
    return { ok: false, error: 'Discussion title or body exceeds allowed length.' };
  }

  return { ok: true, data: { title, domain, category, body: bodyText, author } };
}

export function validateTeamMemberPayload(body, { partial = false } = {}) {
  if (!isPlainObject(body)) {
    return { ok: false, error: 'Request body must be a valid object.' };
  }

  const out = {};

  if (!partial || body.groupType !== undefined) {
    const groupType = getTrimmedString(body.groupType);
    if (!['faculty', 'student_leadership'].includes(groupType)) {
      return {
        ok: false,
        error: 'Group type must be either faculty or student_leadership.',
      };
    }
    out.groupType = groupType;
  }

  if (!partial || body.role !== undefined) {
    const role = getTrimmedString(body.role);
    if (!role || role.length < 2 || role.length > 100) {
      return { ok: false, error: 'Role must be between 2 and 100 characters.' };
    }
    out.role = role;
  }

  if (!partial || body.name !== undefined) {
    const name = getTrimmedString(body.name);
    if (!name || name.length < 2 || name.length > 100) {
      return { ok: false, error: 'Name must be between 2 and 100 characters.' };
    }
    out.name = name;
  }

  if (!partial || body.department !== undefined) {
    const department = getTrimmedString(body.department);
    if (!department || department.length < 2 || department.length > 120) {
      return { ok: false, error: 'Department/Year must be between 2 and 120 characters.' };
    }
    out.department = department;
  }

  if (!partial || body.note !== undefined) {
    const note = getTrimmedString(body.note);
    if (note.length > 400) {
      return { ok: false, error: 'Bio/note must be 400 characters or fewer.' };
    }
    out.note = note;
  }

  if (body.displayOrder !== undefined && body.displayOrder !== '') {
    const parsed = Number(body.displayOrder);
    if (!Number.isInteger(parsed) || parsed < 0 || parsed > 9999) {
      return { ok: false, error: 'Display order must be a whole number between 0 and 9999.' };
    }
    out.displayOrder = parsed;
  } else if (!partial) {
    out.displayOrder = 0;
  }

  if (body.removePhoto !== undefined) {
    out.removePhoto = body.removePhoto === true || body.removePhoto === 'true';
  }

  return { ok: true, data: out };
}
