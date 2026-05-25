export default function filterNullValues(obj) {
  return Object.fromEntries(
    Object.entries(obj).reduce((acc, [key, value]) => {
      if (value !== null) {
        acc.push([key, value]);
      }
      return acc;
    }, [])
  );
}
