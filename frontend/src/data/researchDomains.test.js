import { test } from 'node:test';
import assert from 'node:assert/strict';
import { RESEARCH_DOMAINS, matchesResearchDomain, getResearchDomain, isPublishedResearch, researchDomainLabel } from './researchDomains.js';

test('the eight distinct domains all contain starter project ideas', () => {
  assert.equal(RESEARCH_DOMAINS.length, 8);
  assert.equal(new Set(RESEARCH_DOMAINS.map(d => d.id)).size, 8);
  for (const d of RESEARCH_DOMAINS) {
    assert.equal(getResearchDomain(d.id), d);
    assert.ok(d.ideas.length >= 3);
    assert.ok(matchesResearchDomain({domain:d.title}, d.id));
  }
});
test('domain filters match existing and interdisciplinary records but avoid substring false positives', () => {
  assert.ok(matchesResearchDomain({title:'Low-Power Edge AI for Campus Environmental Sensing', tags:['IoT','Sustainability']}, 'ai'));
  assert.ok(matchesResearchDomain({title:'Low-Power Edge AI for Campus Environmental Sensing', tags:['IoT','Sustainability']}, 'robotics'));
  assert.ok(matchesResearchDomain({title:'Low-Power Edge AI for Campus Environmental Sensing', tags:['IoT','Sustainability']}, 'agriculture'));
  assert.ok(matchesResearchDomain({domain:'Entrepreneurship & Startups'}, 'business'));
  assert.ok(matchesResearchDomain({title:'Digital Forensics and Incident Response'}, 'cyber'));
  assert.ok(matchesResearchDomain({title:'A study of crops and irrigation'}, 'agriculture'));
  assert.ok(matchesResearchDomain({title:'Wearable health monitoring', keywords:['healthcare']}, 'health'));
  assert.ok(matchesResearchDomain({title:'Astronomy and astrolabes'}, 'space'));
  assert.ok(matchesResearchDomain({title:'Education and sociology'}, 'social'));
  assert.equal(matchesResearchDomain({title:'Rainfall assessment'}, 'ai'), false);
  assert.equal(matchesResearchDomain({title:'Miscellaneous'}, 'unknown'), false);
  assert.ok(matchesResearchDomain({title:'Miscellaneous'}, 'All'));
  assert.equal(researchDomainLabel({title:'Miscellaneous'}), 'Interdisciplinary');
});
test('the domain paper listing must exclude unpublished and pending review records', () => {
  assert.ok(isPublishedResearch({approvalStatus:'Approved', publicationStatus:'Published'}));
  assert.equal(isPublishedResearch({approvalStatus:'Pending', publicationStatus:'Published'}),false);
  assert.equal(isPublishedResearch({approvalStatus:'Approved', publicationStatus:'Draft'}),false);
  assert.equal(isPublishedResearch(undefined), false);
});
