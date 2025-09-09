import 'dotenv/config';
export const convertDateToTimestamp = (date: string | Date) => {
  const MILISECONDS_PER_SECOND: number = 1000;
  return new Date(date).getTime() / MILISECONDS_PER_SECOND;
};
export const calculatePagination = (page: number, pageSize: number) => {
  const skip = (Number(page) - 1) * Number(pageSize);
  const limit = Number(pageSize);
  return {
    skip,
    limit,
  };
};

export const renderTemplate = (
  html: string,
  variables: Record<string, string>,
): string => {
  return html.replace(/{{(.*?)}}/g, (_, key) => {
    const value = variables[key.trim()];
    return value !== undefined && value !== null ? value : '';
  });
};

export const isNotLocal: boolean = ['production', 'sandbox'].includes(
  process.env.NODE_ENV as string,
);
