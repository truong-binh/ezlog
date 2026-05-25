import { normalizeToOptions } from 'commons/SelectUtils';

const { createSelector } = require('reselect');
export const makeReselectState = (func) => createSelector([func], (val) => val);

const getLabelName = (state, name) => name;

export const reselectGetOptions = (func) =>
  createSelector([func, getLabelName], (options, name) => normalizeToOptions(options, name));
