// Tarn-owned file (not from Orca). See tarn/docs/upstream-sync.md, hook point for catalogs.
import { parseGitRepositoryIdentity } from '../plugins/catalog/plugin-git-repository-identity'

/** Plugin catalogs published by Orca's maintainers (github.com/stablyai/*). */
export function isOrcaPublishedCatalog(url: string): boolean {
  const source = parseGitRepositoryIdentity(url)
  return source?.host === 'github.com' && source.owner.toLowerCase() === 'stablyai'
}
