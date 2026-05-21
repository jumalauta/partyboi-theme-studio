// Parse the leading path segment as a slide index, falling back to 0 for
// missing / non-numeric / out-of-range values.
export const getInitialIndex = (pathname: string, slidesCount: number): number => {
    const index = parseInt(pathname.split("/")[1]);
    return isFinite(index) && index >= 0 && index < slidesCount ? index : 0;
};
