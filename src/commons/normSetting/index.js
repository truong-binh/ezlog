export const checkColumsDisplay = (columns) => {
  if (columns) {
    const result = columns.filter((el) => {
      return el.DisplayInFormular === true;
    });
    return result;
  } else {
    return [];
  }
};

export const findFieldInFormByFormulas = (columns, type) => {
  const dataColumns = cutSysSettingGridsToArray(columns);
  const columnsDisplay =
    type === 'field' ? checkColumsDisplay(dataColumns) : checkColumsDisplayWithRequired(dataColumns);
  if (columnsDisplay.length === 0) {
    return;
  } else {
    const columnsFieldNames = columnsDisplay.map((el) => {
      return el.ColumnName;
    });
    return columnsFieldNames;
  }
};

export const checkColumsDisplayWithRequired = (columns) => {
  if (columns) {
    const result = columns.filter((el) => {
      return el.RequirementValue === true;
    });
    return result;
  } else {
    return [];
  }
};

const cutSysSettingGridsToArray = (columns) => {
  let result = [];
  if (columns && columns.length > 0) {
    for (let i = 0; i < columns.length; i++) {
      if (columns[i].SysSettingGrids.length > 0) {
        result.push(...columns[i].SysSettingGrids);
      }
    }
    return columns.concat(result);
  }
};

export const checkFieldDisplayForm = (fieldName, type, columsFomurlasProps) => {
  if (columsFomurlasProps && columsFomurlasProps.length > 0) {
    const columnsInFormulas = findFieldInFormByFormulas(columsFomurlasProps, type);
    if (columsFomurlasProps && columnsInFormulas) {
      const check = columnsInFormulas.includes(fieldName);
      return check;
    }
  }
};
