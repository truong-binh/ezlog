export const getDocBytemplate = (objData, template = 'data') => {
  const getData = new Function('data', `return ${template}`);
  const doc = getData(objData);
  return doc;
};
