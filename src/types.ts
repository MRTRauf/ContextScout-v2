export type V2RoleFamily = 'RB/LB' | 'CB' | 'RWB/LWB';

export type V2Tab =
  | 'overview'
  | 'explorer'
  | 'dossier'
  | 'comparison'
  | 'shortlist'
  | 'research';

export type ClaimCategory =
  | 'MODEL_LEVEL_CONTEXTUAL'
  | 'DESCRIPTIVE_OBSERVATION'
  | 'EXPLORATORY_UNCERTAINTY_DIAGNOSTIC'
  | 'UNSUPPORTED_PREDICTIVE_RANKING'
  | 'WITHHELD_OR_DEFERRED_RESEARCH';

export type IdentitySource = 'v1_exact_verified' | 'id_fallback';

export interface IdentityMappingAudit {
  sourceArtifact: string;
  sourceSha256: string;
  matchingMethod: string;
  v1FbWbProfilesTotal: number;
  exactFbWbMatched: number;
  ambiguousMatches: number;
  uniqueMatchedPlayers: number;
  matchedTeams: number;
  totalV2Teams: number;
  unmatchedTeamIds: number[];
  playerConflicts: number;
  teamConflicts: number;
  qualityCrossChecked: number;
  qualityMismatches: number;
}

export interface FamilyMeta {
  label: string;
  shortLabel: string;
  scopeStatus: string;
  claimCategory: ClaimCategory;
  m1Permitted: boolean;
  m1ExploratoryOnly: boolean;
  m2ModelBenchmarkPermitted: boolean;
  m2IndividualRankingPermitted: boolean;
  ebDiagnosticPermittedInResearchLab: boolean;
  summary: string;
}

export interface FamilyCounts {
  allObserved: number;
  ge600: number;
  ge900: number;
  preJan900: number;
  preJan600: number;
  named900: number;
  namedAll: number;
  withJanFebM1: number;
  preJan900WithJanFebM1: number;
  totalPasses: number;
}

export interface ZoneWidthCell {
  widthIndex: number;
  xIndex: number;
  widthLabel: string;
  xLabel: string;
  passes: number;
  shareOfPasses: number;
  completionRate: number | null;
  jointProgressionRate: number | null;
}

export interface PlayerM1Contextual {
  window: string;
  claimCategory: ClaimCategory;
  modelClaimCategory: ClaimCategory;
  isExploratoryFamily: boolean;
  preJanMinutes: number;
  preJanCohort: 900 | 600 | null;
  valPasses: number;
  valCompleted: number;
  observedRate: number;
  expectedContextOnly: number;
  expectedSimple: number;
  diffPp: number;
  underPressure: {
    passes: number;
    observedRate: number | null;
    expectedContextOnly: number | null;
  };
  byThird: Array<{
    label: string;
    passes: number;
    observedRate: number | null;
    expectedContextOnly: number | null;
  }>;
  caveat: string;
}

export interface V2PlayerProfile {
  id: string;
  playerId: number;
  displayLabel: string;
  shortLabel: string;
  identitySource: IdentitySource;
  teamId: number;
  teamLabel: string;
  teamIdentitySource: IdentitySource;
  teamCount: number;
  leagueId: number;
  league: string;
  roleFamily: V2RoleFamily;
  isExploratoryFamily: boolean;
  isDescriptiveOnlyFamily: boolean;
  claimCategory: ClaimCategory;
  eligibilityTier: 0 | 600 | 900;
  preJanEligibilityTier: 0 | 600 | 900;
  matches: number;
  minutes: number;
  trainMinutes: number;
  valMinutes: number;
  openPasses: number;
  completedPasses: number;
  completionRate: number | null;
  openPassesPer90: number | null;
  attemptedProgression: number;
  completedProgression: number;
  jointProgressionRate: number | null;
  completedProgressionsPer90: number | null;
  teamProgressionOnPitch: number | null;
  teamProgressionShare: number | null;
  definedShareMatches: number;
  undefinedShareMatches: number;
  possessionValidatedProfiles: number;
  possessionWithheldProfiles: number;
  underPressurePasses: number;
  underPressureCompletion: number | null;
  counterPasses: number;
  nativePositionPassCounts: Record<string, number>;
  priorContextSummary: {
    meanTeamExclCompletionRate: number | null;
    meanTeamExclOpenPassesPer90: number | null;
    meanOppCompletionConcededRate: number | null;
    nonColdProfiles: number;
  };
  zoneWidthGrid: ZoneWidthCell[];
  m1Contextual: PlayerM1Contextual | null;
  m2PlayerRank: null;
}

export interface DifficultyStratum {
  dimension: string;
  stratum: string;
  passes: number;
  observedRate: number;
  expectedSimple: number;
  expectedContextOnly: number;
  diffPp: number;
  simpleLogLoss: number;
  contextOnlyLogLoss: number;
  deltaLogLoss: number;
}

export interface ModelCohortScore {
  cohortLabel: string;
  passes: number;
  completedProgressions?: number;
  observedRate?: number;
  observedJointRate?: number;
  expectedSimple: number;
  expectedContextOnly: number;
  diffPp: number;
  simpleLogLoss: number;
  contextOnlyLogLoss: number;
  deltaLogLoss: number;
  simpleBrier: number;
  contextOnlyBrier: number;
  deltaBrier: number;
}

export interface M1FamilyBenchmark {
  positionFamily: 'RB/LB' | 'CB';
  isExploratoryFamily: boolean;
  claimCategory: ClaimCategory;
  verdict: string;
  calibrationMethod: string;
  parityVerified: boolean;
  cohorts: {
    eligible_900: ModelCohortScore;
    eligible_600: ModelCohortScore;
    whole_family: ModelCohortScore;
  };
  difficultyStrata: DifficultyStratum[];
}

export interface M2ModelBenchmark {
  claimCategory: ClaimCategory;
  permittedFamilies: string[];
  prohibitedFamilies: string[];
  individualRankingProhibited: boolean;
  verdict: string;
  calibrationMethod: string;
  parityVerified: boolean;
  estimandDefinition: string;
  nonOverturnNotice: string;
  rbLbDevValidation: {
    eligible_900: ModelCohortScore;
    eligible_600: ModelCohortScore;
    whole_family: ModelCohortScore;
    difficultyStrata: DifficultyStratum[];
  };
}

export interface V2Workspace {
  schemaVersion: string;
  generatedUtc: string;
  mode: string;
  contractSha256: string;
  dataSource: {
    provider: string;
    pinnedCommit: string;
    devSqliteSha256: string;
    devFixturesTotal: number;
    devTrainFixtures: number;
    devValidationFixtures: number;
    spentMarMayExcluded: number;
    leagues: string[];
    pitchCoordinateUnits: string;
    identityPolicy: string;
    identityMappingAudit: IdentityMappingAudit;
  };
  families: Record<V2RoleFamily, FamilyMeta>;
  familyCounts: Record<V2RoleFamily, FamilyCounts>;
  m1ModelBenchmarks: Record<'RB/LB' | 'CB', M1FamilyBenchmark>;
  m2ModelBenchmark: M2ModelBenchmark;
  profiles: V2PlayerProfile[];
}

export interface CalibrationBin {
  lower: number;
  upper: number;
  n: number;
  predicted: number;
  observed: number;
}

export interface CalibrationSummary {
  observed_mean: number;
  predicted_mean: number;
  calibration_in_the_large_diff: number;
  calibration_intercept: number | null;
  calibration_slope: number | null;
  ece_fixed_bins: number;
  ece_10_bins: number;
  bins: CalibrationBin[];
}

export interface LadderRow {
  model: string;
  n: number;
  logLoss: number;
  brier: number;
  observedMean: number;
  predictedMean: number;
  citlDiff: number;
  ece10: number;
  slope: number | null;
}

export interface ExploratoryEbPlayer {
  playerId: number;
  displayLabel: string;
  shortLabel: string;
  identitySource: IdentitySource;
  teamId: number;
  teamLabel: string;
  league: string;
  roleMinutes: number;
  passesN: number;
  matchesPlayed: number;
  observedRate: number;
  expectedRate: number;
  rawResidualPp: number;
  fisherInfoIp: number;
  shrinkageWeightBp: number;
  unshrunkLogOdds: number;
  ebLogOdds: number;
  condSe: number;
  condCi95: [number, number];
  kassSteffeyCi95: [number, number];
  nestedEbLogOdds: number;
  nestedSe: number;
  nestedCi95: [number, number];
  nestedShrinkageB: number;
  infoDampingJOverI: number;
  zeroInsideCondCi: boolean;
  zeroInsideNestedCi: boolean;
}

export interface ExploratoryEbFamily {
  positionFamily: 'RB/LB' | 'CB';
  isExploratoryFamily: boolean;
  cohortLabel: string;
  frozenTau2Hat: number;
  frozenTau2ProfileCi95: [number, number];
  nestedTau2PlayerHat: number;
  nestedTau2PlayerMatchHat: number;
  playerCount: number;
  zeroInsideCondCiCount: number;
  zeroInsideNestedCiCount: number;
  sortedBy: string;
  players: ExploratoryEbPlayer[];
}

export interface V2Evidence {
  schemaVersion: string;
  generatedUtc: string;
  contractSha256: string;
  scientificVerdict: {
    stage: string;
    protocol_version: string;
    datasets: Record<string, unknown>;
    permitted_product_claims: Record<
      string,
      {
        verdict: string;
        scope?: string;
        mandatory_caveat?: string;
        rationale?: string;
      }
    >;
    preserved_v1_scientific_gates: Record<string, string>;
  };
  claimContract: {
    contract_id: string;
    contract_version: string;
    claim_categories: Record<ClaimCategory, { label: string; permitted_in_v2: boolean; summary: string }>;
    feature_permissions: Array<{
      claim_id: string;
      title: string;
      category: ClaimCategory;
      stage07er_verdict: string;
      permitted: boolean;
      exploratory_badge_required?: boolean;
      ui_surface: string[];
      mandatory_disclosures: string[];
    }>;
  };
  m1SixTierLadder: {
    devValidation: Record<'RB/LB' | 'CB', Record<'eligible_900' | 'whole_family', LadderRow[]>>;
    ligue1PostCutoff: Record<'RB/LB' | 'CB', Record<'eligible_900' | 'whole_family', LadderRow[]>>;
  };
  m1Ligue1FullSeason: Record<
    'RB/LB' | 'CB',
    {
      passes: number;
      uniquePlayers: number;
      uniqueDates: number;
      simpleLogLoss: number;
      contextOnlyLogLoss: number;
      deltaLogLoss: number;
      deltaBrier: number;
      playerCi95: [number, number];
      dateCi95: [number, number];
      verdict: string;
      isExploratory: boolean;
    }
  >;
  m2ModelComparison: {
    individualRankingProhibited: boolean;
    distinctionNote: string;
    devValidation: Record<
      'RB/LB' | 'CB',
      Record<
        'eligible_900' | 'whole_family',
        {
          passes: number;
          positives: number;
          positiveRate: number;
          simpleLogLoss: number;
          contextOnlyLogLoss: number;
          deltaLogLoss: number;
          playerHolmCi975: [number, number];
          dateHolmCi975: [number, number];
          mmeReferenceNats: number;
        }
      >
    >;
    ligue1FullSeason: Record<
      'RB/LB' | 'CB',
      {
        passes: number;
        positives: number;
        positiveRate: number;
        uniquePlayers: number;
        uniqueDates: number;
        simpleLogLoss: number;
        contextOnlyLogLoss: number;
        deltaLogLoss: number;
        deltaBrier: number;
        playerHolmCi975: [number, number];
        dateHolmCi975: [number, number];
        holmFamilySizeM: number;
        mmeReferenceNats: number;
        verdict: string;
        isExploratory: boolean;
      }
    >;
  };
  m4DeferralAudit: {
    verdict: string;
    recommendation: string;
    multiplicityRule: string;
    deferralRationale: string;
  };
  reliabilityAndDependence: Record<
    'RB/LB' | 'CB',
    {
      isExploratory: boolean;
      matchedPlayers450m: number;
      rawPearsonR: number;
      unshrunkPearsonR: number;
      unshrunkIcc21: number;
      ebPearsonR: number;
      ebIcc21: number;
      h1ToH2MseDeltaEbVsUnshrunk: number;
      h1ToH2MseDeltaCi95: [number, number];
      overdispersionPhi: number;
      overdispersionPValue: number;
      nestedPlayerVarianceDropPct: number;
      prospectiveRankCohortN: number;
      primaryRankWidthMedian: number;
      nestedRankWidthMedian: number;
      playersPTop10Ge80PctPrimary: number;
      playersPTop10Ge80PctNested: number;
      maxPTop10Nested: number;
    }
  >;
  calibration: {
    identityRetentionRule: string;
    devValidation: Record<string, CalibrationSummary>;
    ligue1ExternalReplication: Record<string, CalibrationSummary>;
  };
  externalEvaluation: {
    pristineConfirmationAchieved: boolean;
    ligue1: {
      label: string;
      pristine: boolean;
      acceptedFixtures: number;
      cataloguedFixtures: number;
      originalQuarantineRatePct: number;
      profilingFixtures: number;
      scoringFixtures: number;
      passesExtracted: number;
      profilesExtracted: number;
      unseenLeagueEncoding: string;
      rwbLwbDescriptive: {
        profiles: number;
        unique_players: number;
        unique_matches: number;
        open_play_passes: number;
        m1_completion_rate: number;
        m2_joint_progression_rate: number;
      };
      consumedMarkerUtc: string;
      consumedMarkerSha256: string;
      note: string;
    };
    isl: {
      label: string;
      currentlyPristine: boolean;
      qaAccessed: boolean;
      verdict: string;
      regularSeasonTotal: number;
      regularSeasonAccepted: number;
      regularSeasonQuarantined: number;
      quarantineRatePct: number;
      haltThresholdPct: number;
      playoffsTotal: number;
      playoffsAccepted: number;
      playoffsQuarantined: number;
      outcomesScored: number;
      haltReason: string;
      consumedMarkerUtc: string;
      consumedMarkerSha256: string;
      loggingDefectDocumented: boolean;
      loggingDefectNote: string;
    };
    t1H1bPrimary900Summary: Record<
      'RB/LB' | 'CB',
      {
        devValidationDeltaEbVsUnshrunk: number;
        ligue1DeltaEbVsUnshrunk: number;
        ligue1ObservedPlayers: number;
        ligue1WholeFamilyDeltaEbVsUnshrunk: number;
        verdict: string;
      }
    >;
  };
  exploratoryEbDiagnostics: {
    claimCategory: ClaimCategory;
    rankingProhibited: boolean;
    warningBanner: string;
    families: Record<'RB/LB' | 'CB', ExploratoryEbFamily>;
  };
  knownTechnicalIssues: Record<
    string,
    {
      frozen_file: string;
      description: string;
      resolution_in_stage08bp: string;
    }
  >;
  governance: {
    authorNotice: string;
    statsbombCredit: string;
    statsbombExtendedAuthNote: string;
    asaAttributionText: string;
    asaPermissionSupplementNote: string;
    asaTechnicallyDeferred: boolean;
    asaContributesToV2Display: boolean;
    publicationAuthorized: boolean;
    protectedArtifactsVerified: {
      prior_protected_41_count: number;
      stage07er_verified_count: number;
      historical_qa_verified_count: number;
      v1_release_source_verified_count: number;
      v2_dev_sqlite_sha256: string;
      all_verified: boolean;
    };
  };
}

export interface ShortlistEntry {
  id: string;
  status: 'To Review' | 'Video Queued' | 'Hold' | 'Pass';
  note: string;
}
