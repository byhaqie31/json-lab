export function usePathFinder() {
  function buildPath(segments: (string | number)[]): string {
    if (segments.length === 0) return 'root'

    let path = ''
    for (const seg of segments) {
      if (typeof seg === 'number') {
        path += `[${seg}]`
      } else if (/^[a-zA-Z_$][a-zA-Z0-9_$]*$/.test(seg)) {
        path += path ? `.${seg}` : seg
      } else {
        path += path ? `["${seg}"]` : `["${seg}"]`
      }
    }
    return path
  }

  function buildBreadcrumb(segments: (string | number)[]): string[] {
    const crumbs = ['root']
    for (const seg of segments) {
      if (typeof seg === 'number') {
        crumbs.push(`[${seg}]`)
      } else {
        crumbs.push(seg)
      }
    }
    return crumbs
  }

  return { buildPath, buildBreadcrumb }
}
