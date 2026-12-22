/**
 * Topology: the three trees a person writes to and reads from, and how a write
 * finds the right one.
 *
 * A person has one identity (one key root) referenced by up to three trees:
 * project-public, project-private, and global-private. This module resolves
 * which of them exist from a working directory ({@link resolveTrees}), and
 * routes a write to one of them by scope, ensuring a project tree owns its own
 * git hygiene ({@link openTreeForWriting}). Reading the union across trees is the
 * projection layer's `orderedEventsOfRecord`. Finding which single tree an entity
 * lives in (so a transition follows it and never splits its history) is
 * {@link locateEntityScope}, or {@link locateEntityScopeWith} for a caller that
 * can answer "does this tree hold it?" faster than a replay can, with
 * {@link replayingBirthProbe} as the answer the chain itself gives, for a caller
 * searching trees this module cannot name. What TAILS the trees here hold (with
 * what each one holds and whether its cut is already authorized) is
 * {@link tailsHeld}, and finding which tree holds ONE of them, so a waiver over it
 * lands where the census that reads it looks, is {@link locateTailScope}: a search
 * over that same enumeration. Which trees a search from here covers at all is
 * {@link treesSearched}, for the reading that has to say where it looked.
 */

export {
  AsideError,
  type AsideListed,
  type AsidePlace,
  asidePlaceInGit,
  asidePlaceInHome,
  asidesFor,
  asidesIn,
  describeAside,
  type KeptAside,
  setAside,
  treesToKeep,
  type Undone,
  undoAside,
  undoCommandFor,
  withRestoreLock,
} from './backup/aside.js';
export {
  type Assigned,
  assignDestination,
  assignGlobalDestination,
  BACKUP_CONFIG,
  BackupConfigError,
  backupConfigPath,
  destinationOf,
  globalDestinationOf,
  readBackupConfig,
  whyNotADestination,
} from './backup/config.js';
export {
  BACKUP_MANIFEST,
  BackupRefusedError,
  type BackupTree,
  type Copied,
  type CopyStanding,
  type PreparedCopy,
  planCopy,
  prepareCopy,
  standingOfCopy,
  writeCopy,
} from './backup/copy.js';
export {
  type CacheStanding,
  cacheOf,
  cleanGitEnv,
  commitAndPush,
  GitDestinationError,
  isGitDestination,
  keptAs,
  type Pushed,
  standingOfCache,
  syncCache,
  whyNotARemote,
  withCacheLock,
  withoutUserinfo,
} from './backup/git-destination.js';
export {
  copyNamed,
  noWriterHolds,
  type PreparedRestore,
  prepareRestore,
  type Restored,
  restoreCopies,
} from './backup/restore.js';
export {
  type CopyReading,
  readCopy,
  type Standing,
} from './backup/verify.js';
export { type Ask, type DefaultBranch, theDefaultBranch } from './default-branch.js';
export {
  ExcludeBlockError,
  excludeFileOf,
  excludeLinesOf,
  withExcludeLines,
  withoutExcludeLines,
} from './git-exclude.js';
export { gitPlaceOf, isWithin, notesRootOf } from './git-place.js';
export { publicTreeIsLocal, vanishedLocalTrees } from './local-record.js';
export {
  type BirthProbe,
  type HeldTail,
  locateEntityScope,
  locateEntityScopeWith,
  locateLinkScope,
  locateTailScope,
  replayingBirthProbe,
  replayingRecordProbe,
  tailsHeld,
  treesSearched,
} from './locate.js';
export { MachineryUnavailableError } from './machinery-place.js';
export {
  type PrivateTreeVisibility,
  PrivateTreeVisibleError,
  privateTreeVisibility,
  realOfMaybeMissing,
} from './private-tree.js';
export {
  type LeftBehind,
  type LinkedTree,
  type MovedTree,
  movePrivateTree,
  type PrivateTreesLeftBehind,
  privateTreesLeftBehind,
} from './private-tree-move.js';
export {
  type AgentSigning,
  agentKeyRoot,
  type Discovery,
  type DiscoveryEnv,
  discover,
  type NoProjectRoot,
  type PassedOverTree,
  PRIVATE_DIR,
  PROJECT_DIR,
  type ResolvedTrees,
  resolveTrees,
  whyNoProjectRootAt,
  withAgentKey,
} from './resolve.js';
export {
  type AgentStanding,
  agentRetiredIn,
  agentSignsIn,
  agentStanding,
  chainRootForScope,
  type DeferredWrite,
  deferredWrite,
  guardWrites,
  type KeyChoice,
  keyChoiceIn,
  keyRefusalIn,
  type OpenTreeOptions,
  type Origin,
  openTreeForWriting,
  type RoutedKind,
  reachableTrees,
  resolveScope,
  type Scope,
  signerFor,
  signerHeldFor,
  TreeUnavailableError,
  treeWords,
  type WriteGuard,
} from './routing.js';
