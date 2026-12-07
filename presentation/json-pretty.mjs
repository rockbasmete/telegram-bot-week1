// JSON с отступами — как JSON.stringify(..., null, 2) в версии 04
export const jsonPretty = (c, data, status = 200) =>
  c.body(JSON.stringify(data, null, 2), status, {
    'Content-Type': 'application/json; charset=utf-8',
  });
