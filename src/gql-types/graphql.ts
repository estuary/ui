/* eslint-disable */
import { TypedDocumentNode as DocumentNode } from '@graphql-typed-document-node/core';
export type Maybe<T> = T | null;
export type InputMaybe<T> = T | null | undefined;
export type Exact<T extends { [key: string]: unknown }> = { [K in keyof T]: T[K] };
export type MakeOptional<T, K extends keyof T> = Omit<T, K> & { [SubKey in K]?: Maybe<T[SubKey]> };
export type MakeMaybe<T, K extends keyof T> = Omit<T, K> & { [SubKey in K]: Maybe<T[SubKey]> };
export type MakeEmpty<T extends { [key: string]: unknown }, K extends keyof T> = { [_ in K]?: never };
export type Incremental<T> = T | { [P in keyof T]?: P extends ' $fragmentName' | '__typename' ? T[P] : never };
/** All built-in and custom scalars, mapped to their actual values */
export type Scalars = {
  ID: { input: string; output: string; }
  String: { input: string; output: string; }
  Boolean: { input: boolean; output: boolean; }
  Int: { input: number; output: number; }
  Float: { input: number; output: number; }
  Collection: { input: string; output: string; }
  /**
   * Implement the DateTime<Utc> scalar
   *
   * The input/output is a string in RFC3339 format.
   */
  DateTime: { input: string; output: string; }
  Id: { input: string; output: string; }
  /** A scalar that can represent any JSON value. */
  JSON: { input: any; output: any; }
  /** A scalar that can represent any JSON Object value. */
  JSONObject: { input: any; output: any; }
  /**
   * ISO 8601 calendar date without timezone.
   * Format: %Y-%m-%d
   *
   * # Examples
   *
   * * `1994-11-13`
   * * `2000-02-24`
   */
  NaiveDate: { input: string; output: string; }
  Name: { input: string; output: string; }
  Prefix: { input: string; output: string; }
  /** A secret returned by the API, such as a bearer credential. The value is serialized as a string, but clients must treat it as sensitive: redact it from logs and UIs, and never pass it to a language model. */
  Sensitive: { input: any; output: any; }
  /** A 64-bit unsigned integer, serialized as a decimal string. */
  UInt64: { input: string; output: string; }
  /**
   * A UUID is a unique 128-bit number, stored as 16 octets. UUIDs are parsed as
   * Strings within GraphQL. UUIDs are used to assign unique identifiers to
   * entities without requiring a central allocating authority.
   *
   * # References
   *
   * * [Wikipedia: Universally Unique Identifier](http://en.wikipedia.org/wiki/Universally_unique_identifier)
   * * [RFC4122: A Universally Unique Identifier (UUID) URN Namespace](http://tools.ietf.org/html/rfc4122)
   */
  UUID: { input: string; output: string; }
  /** URL is a String implementing the [URL Standard](http://url.spec.whatwg.org/) */
  Url: { input: string; output: string; }
};

export type AwsPrivateLink = {
  __typename?: 'AWSPrivateLink';
  azIds: Array<Scalars['String']['output']>;
  region: Scalars['String']['output'];
  serviceName: Scalars['String']['output'];
  serviceRegion?: Maybe<Scalars['String']['output']>;
};

export type AwsPrivateLinkInput = {
  azIds: Array<Scalars['String']['input']>;
  region: Scalars['String']['input'];
  serviceName: Scalars['String']['input'];
  serviceRegion?: InputMaybe<Scalars['String']['input']>;
};

/** Status of the abandonment evaluation for a task. */
export type AbandonStatus = {
  __typename?: 'AbandonStatus';
  /** When this spec was last checked for abandonment */
  lastEvaluated?: Maybe<Scalars['DateTime']['output']>;
};

/**
 * Status of the task shards running in the data-plane. This records information about
 * the activations of builds in the data-plane, including any subsequent re-activations
 * due to shard failures.
 */
export type ActivationStatus = {
  __typename?: 'ActivationStatus';
  /**
   * The build id that was last activated in the data plane.
   * If this is less than the `last_build_id` of the controlled spec,
   * then an activation is still pending.
   */
  lastActivated: Scalars['Id']['output'];
  /**
   * The time at which the last data plane activation was performed.
   * This could have been in order to activate a recent publication,
   * or in response to a shard failure.
   */
  lastActivatedAt?: Maybe<Scalars['DateTime']['output']>;
  /**
   * The most recent shard failure to have been observed. The presence of a failure here
   * does not necessarily mean that the shard is currently in a failed state, as it may
   * have been re-activated since the failure occurred.
   */
  lastFailure?: Maybe<ShardFailure>;
  /**
   * The next time at which failed task shards will be re-activated. If this is present, then
   * there has been at least one observed shard failure, which the controller has not yet handled.
   */
  nextRetry?: Maybe<Scalars['DateTime']['output']>;
  /**
   * Count of shard failures that have been observed over the last 24 hours for the currently activated
   * build. This resets to 0 when a newly published build is activated.
   */
  recentFailureCount: Scalars['Int']['output'];
  /** If this is a task with shards, this will track their last observed status. */
  shardStatus?: Maybe<ShardStatusCheck>;
};

/** An alert from the alert_history table */
export type Alert = {
  __typename?: 'Alert';
  /** The type of the alert */
  alertType: AlertType;
  /**
   * The alert arguments contain additional details about the alert, which
   * may be used in formatting the alert message.
   */
  arguments: Scalars['JSON']['output'];
  /** The catalog name that the alert pertains to. */
  catalogName: Scalars['String']['output'];
  /** Time at which the alert became active. */
  firedAt: Scalars['DateTime']['output'];
  /**
   * Optional arguments for the resolution. Most commonly, this will be null
   * and the regular `arguments` would be used during resolution in that case.
   */
  resolvedArguments?: Maybe<Scalars['JSON']['output']>;
  /**
   * The time at which the alert was resolved, or null if it is still active.
   * Event alerts complete when recorded, with `resolved_at` equal to `fired_at`.
   */
  resolvedAt?: Maybe<Scalars['DateTime']['output']>;
};

/** A single row from `public.alert_configs`. */
export type AlertConfigEntry = {
  __typename?: 'AlertConfigEntry';
  catalogPrefixOrName: Scalars['String']['output'];
  config: Scalars['JSON']['output'];
  createdAt: Scalars['DateTime']['output'];
  detail?: Maybe<Scalars['String']['output']>;
  /**
   * The fully-resolved effective config at this scope, merging all
   * ancestor prefix layers and controller defaults.
   */
  effective: EffectiveAlertConfig;
  id: Scalars['Id']['output'];
  lastModifiedBy?: Maybe<Scalars['UUID']['output']>;
  updatedAt: Scalars['DateTime']['output'];
};

export type AlertConfigEntryConnection = {
  __typename?: 'AlertConfigEntryConnection';
  /** A list of edges. */
  edges: Array<AlertConfigEntryEdge>;
  /** Information to aid in pagination. */
  pageInfo: PageInfo;
};

/** An edge in a connection. */
export type AlertConfigEntryEdge = {
  __typename?: 'AlertConfigEntryEdge';
  /** A cursor for use in pagination */
  cursor: Scalars['String']['output'];
  /** The item at the end of the edge */
  node: AlertConfigEntry;
};

/**
 * Optional filter for the `alertConfigs` query. When omitted, all accessible
 * rows are returned. A filter only narrows those results; the caller's
 * catalog-read scope is enforced independently, so it can never widen what a
 * caller may see.
 */
export type AlertConfigsFilter = {
  /** Filter on the `catalog_prefix_or_name` column. */
  catalogPrefixOrName?: InputMaybe<PrefixFilter>;
};

export type AlertConnection = {
  __typename?: 'AlertConnection';
  /** A list of edges. */
  edges: Array<AlertEdge>;
  /** Information to aid in pagination. */
  pageInfo: PageInfo;
};

/** An edge in a connection. */
export type AlertEdge = {
  __typename?: 'AlertEdge';
  /** A cursor for use in pagination */
  cursor: Scalars['String']['output'];
  /** The item at the end of the edge */
  node: Alert;
};

export type AlertSubscription = {
  __typename?: 'AlertSubscription';
  alertTypes: Array<AlertType>;
  catalogPrefix: Scalars['Prefix']['output'];
  createdAt: Scalars['DateTime']['output'];
  /**
   * Destination represents the notification destination (i.e. the receiver)
   * as a URI, which can represent any type of transport. For now, only email
   * is supported and every destination URL will have the `mailto:` URI
   * scheme. Future notification mechanisms may use different URI schemes.
   */
  destination: Scalars['Url']['output'];
  detail?: Maybe<Scalars['String']['output']>;
  /**
   * The email recipient for notifications. This may be null for
   * subscriptions that use a different destination type.
   */
  email?: Maybe<Scalars['String']['output']>;
  updatedAt: Scalars['DateTime']['output'];
};

export type AlertSubscriptionsBy = {
  /**
   * Show alert subscriptions for the given catalog namespace prefix. This
   * will return all subscriptions having a catalog prefix that starts with
   * the given prefix. For example, `prefix: "acmeCo/"` would return
   * subscriptions for both `acmeCo/` and `acmeCo/nested/`.
   */
  prefix: Scalars['Prefix']['input'];
};

export type AlertType =
  | 'auto_discover_failed'
  | 'background_publication_failed'
  | 'billing_threshold_exceeded'
  | 'bindings_auto_disabled'
  | 'data_movement_stalled'
  | 'free_trial'
  | 'free_trial_ending'
  | 'free_trial_stalled'
  | 'missing_payment_method'
  | 'shard_failed'
  | 'task_auto_disabled_failing'
  | 'task_auto_disabled_idle'
  | 'task_chronically_failing'
  | 'task_idle';

/** Describes an alert type with user-facing metadata. */
export type AlertTypeInfo = {
  __typename?: 'AlertTypeInfo';
  /** The alert type identifier. */
  alertType: AlertType;
  /** A user-facing description of what this alert type means. */
  description: Scalars['String']['output'];
  /** A short, user-facing alert type name. */
  displayName: Scalars['String']['output'];
  /** An indication of whether the alert type is subscribed to by default. */
  isDefault: Scalars['Boolean']['output'];
  /** An indication of whether the alert type is considered to be a system alert. */
  isSystem: Scalars['Boolean']['output'];
};

export type AlertsBy = {
  /**
   * Optionally filter alerts by active status. If unspecified, both active
   * and resolved alerts will be returned.
   */
  active?: InputMaybe<Scalars['Boolean']['input']>;
  /** Show alerts for the given catalog namespace prefix. */
  prefix: Scalars['String']['input'];
};

/** A binding which Flow disabled, and why. */
export type AutoDisabledBinding = {
  __typename?: 'AutoDisabledBinding';
  /** Source collection of the disabled binding. */
  collection: Scalars['Collection']['output'];
  /** Description of the change that caused Flow to disable the binding. */
  detail: Scalars['String']['output'];
  /** The publication which disabled the binding. */
  pubId: Scalars['Id']['output'];
  /** Why Flow disabled the binding. */
  reason: AutoDisabledReason;
  /** Resource path of the disabled binding. */
  resourcePath: Array<Scalars['String']['output']>;
};

/** Reason that Flow disabled a binding. */
export type AutoDisabledReason =
  /** An incompatible schema change triggered the `disableBinding` policy. */
  | 'INCOMPATIBLE_SCHEMA_CHANGE';

export type AutoDiscoverFailure = {
  __typename?: 'AutoDiscoverFailure';
  /** The number of consecutive failures that have been observed. */
  count: Scalars['Int']['output'];
  /** The timestamp of the first failure in the current sequence. */
  firstTs: Scalars['DateTime']['output'];
  /**
   * The discover outcome corresponding to the most recent failure. This will
   * be updated with the results of each retry until an auto-discover
   * succeeds.
   */
  lastOutcome: AutoDiscoverOutcome;
};

/** The results of an auto-discover attempt */
export type AutoDiscoverOutcome = {
  __typename?: 'AutoDiscoverOutcome';
  /** Bindings that were added to the capture. */
  added: Array<DiscoverChange>;
  /** Errors that occurred during the discovery or evolution process. */
  errors: Array<Error>;
  /**
   * Collections that were modified, either to change the schema or the collection key.
   * Each is represented by one of its bindings.
   */
  modified: Array<DiscoverChange>;
  /** The result of publishing the discovered changes, if a publication was attempted. */
  publishResult?: Maybe<JobStatus>;
  /** Bindings that were removed because they no longer appear in the source system. */
  removed: Array<DiscoverChange>;
  /** Time at which the disocver was attempted */
  ts: Scalars['DateTime']['output'];
};

export type AutoDiscoverStatus = {
  __typename?: 'AutoDiscoverStatus';
  /**
   * If auto-discovery has failed, this will include information about that failure.
   * This field is cleared as soon as a successful auto-discover is run.
   */
  failure?: Maybe<AutoDiscoverFailure>;
  /**
   * The outcome of the last _successful_ auto-discover. If `failure` is set,
   * then that will typically be more recent than `last_success`.
   */
  lastSuccess?: Maybe<AutoDiscoverOutcome>;
  /** Time at which the next auto-discover should be run. */
  nextAt?: Maybe<Scalars['DateTime']['output']>;
  /**
   * The outcome of the a recent discover, which is about to be published.
   * This will typically only be observed if the publication failed for some
   * reason.
   */
  pendingPublish?: Maybe<AutoDiscoverOutcome>;
};

export type AzurePrivateLink = {
  __typename?: 'AzurePrivateLink';
  dnsName?: Maybe<Scalars['String']['output']>;
  location: Scalars['String']['output'];
  resourceType?: Maybe<Scalars['String']['output']>;
  serviceName: Scalars['String']['output'];
};

export type AzurePrivateLinkInput = {
  dnsName?: InputMaybe<Scalars['String']['input']>;
  location: Scalars['String']['input'];
  resourceType?: InputMaybe<Scalars['String']['input']>;
  serviceName: Scalars['String']['input'];
};

export type BillingAddress = {
  __typename?: 'BillingAddress';
  city?: Maybe<Scalars['String']['output']>;
  country?: Maybe<Scalars['String']['output']>;
  line1?: Maybe<Scalars['String']['output']>;
  line2?: Maybe<Scalars['String']['output']>;
  postalCode?: Maybe<Scalars['String']['output']>;
  state?: Maybe<Scalars['String']['output']>;
};

export type BillingAddressInput = {
  city?: InputMaybe<Scalars['String']['input']>;
  country?: InputMaybe<Scalars['String']['input']>;
  line1?: InputMaybe<Scalars['String']['input']>;
  line2?: InputMaybe<Scalars['String']['input']>;
  postalCode?: InputMaybe<Scalars['String']['input']>;
  state?: InputMaybe<Scalars['String']['input']>;
};

export type BillingContact = {
  __typename?: 'BillingContact';
  address?: Maybe<BillingAddress>;
  emails: Array<Scalars['String']['output']>;
  name?: Maybe<Scalars['String']['output']>;
};

export type BillingDayCharges = {
  __typename?: 'BillingDayCharges';
  /** Charges through the end of this day, in US cents. */
  chargesCents: Scalars['Int']['output'];
  date: Scalars['NaiveDate']['output'];
  /** Whether this day is after today, so that its usage is projected. */
  projected: Scalars['Boolean']['output'];
};

/**
 * This UTC month's charges at the end of each day. Days after today are
 * projected at the month's average daily usage so far.
 */
export type BillingMonthToDate = {
  __typename?: 'BillingMonthToDate';
  /**
   * Charges so far, in US cents. A billing threshold alert compares this
   * amount with its configured amount.
   */
  chargesCents: Scalars['Int']['output'];
  /** One entry for each day of the month. */
  days: Array<BillingDayCharges>;
  /**
   * This month's invoice subtotal, in US cents, if each remaining day
   * matches the average daily usage so far.
   */
  projectedSubtotalCents: Scalars['Int']['output'];
};

export type BillingPaymentMethodPayload = {
  __typename?: 'BillingPaymentMethodPayload';
  paymentMethods: Array<PaymentMethod>;
  primaryPaymentMethod?: Maybe<PaymentMethod>;
};

/** The billing arrangement of a tenant. */
export type BillingPlan = ContractPlan | InternalPlan | SelfServePlan;

export type BoolFilter = {
  eq?: InputMaybe<Scalars['Boolean']['input']>;
};

/**
 * A legacy tier of the original authorization model: none, read, write, or
 * admin. A tier conveys the capability bits of its equivalent bundle
 * (`Viewer`, `Writer`, or `Admin`). Prefer capability bundles.
 */
export type Capability =
  | 'admin'
  /** Note that the discriminants here align with those in the database type. */
  | 'none'
  | 'read'
  | 'write';

/**
 * A fine-grained capability bit. Each check of the authorization model
 * requires one or more bits. Bits are internal: grants and token capability
 * masks name capability bundles, which are stable sets of bits.
 */
export type CapabilityBit =
  | 'Assume'
  | 'CatalogRead'
  | 'CreateApiKey'
  | 'CreateGrant'
  | 'CreateSandbox'
  | 'CreateServiceAccount'
  | 'DecryptSecret'
  | 'Delegate'
  | 'DeleteGrant'
  | 'EditBilling'
  | 'EditSecret'
  | 'JournalAppend'
  | 'JournalRead'
  | 'ManageAlerts'
  | 'ManageInviteLinks'
  | 'ManageLegal'
  | 'ModifyDataPlanePrivateNetworking'
  | 'QueryServiceAccounts'
  | 'RevokeApiKey'
  | 'SpecEdit'
  | 'ViewBilling'
  | 'ViewDataPlanePrivateNetworking'
  | 'ViewSecret';

/**
 * A stable, named bundle of capability bits. Grants and token capability
 * masks name bundles rather than bits, so bits may be added, split, or
 * merged without changing stored grants or minted tokens.
 */
export type CapabilityBundle =
  | 'Admin'
  | 'Assume'
  | 'Billing'
  | 'CatalogRead'
  | 'CreateSandbox'
  | 'Delegate'
  | 'EditBilling'
  | 'EditSecret'
  | 'Editor'
  | 'ManageDataPlane'
  | 'ManageServiceAccounts'
  | 'ModifyDataPlanePrivateNetworking'
  | 'TeamAdmin'
  | 'ViewBilling'
  | 'ViewDataPlanePrivateNetworking'
  | 'Viewer'
  | 'Writer';

/** Stats for one binding of a capture, keyed by the collection it writes to. */
export type CaptureBindingStats = {
  __typename?: 'CaptureBindingStats';
  /** The collection name. */
  collection: Scalars['String']['output'];
  /** The most recent publish timestamp of documents captured by this binding. */
  lastPublishedAt?: Maybe<Scalars['DateTime']['output']>;
  /** Documents written to the collection, after combining. */
  out?: Maybe<DocsAndBytes>;
  /** Documents from the connector, before combining. */
  right?: Maybe<DocsAndBytes>;
};

export type CardPaymentMethodDetails = {
  __typename?: 'CardPaymentMethodDetails';
  brand?: Maybe<Scalars['String']['output']>;
  expMonth: Scalars['Int']['output'];
  expYear: Scalars['Int']['output'];
  last4?: Maybe<Scalars['String']['output']>;
};

/**
 * A single stored reporting bucket. The stats for a single catalog name over a
 * single window of the requested time grain.
 */
export type CatalogStats = {
  __typename?: 'CatalogStats';
  /**
   * The name of the catalog that this stats bucket is associated with.
   * The name is either a task, a collection, or a prefix that rolls up both.
   */
  catalogName: Scalars['String']['output'];
  /** Time grain at which this bucket is aggregated over. */
  grain: CatalogStatsGrain;
  /** Combined totals across every task and collection contributing to the row. */
  statsSummary: CatalogStatsSummary;
  /**
   * Binding-level detail, present only on exact task rows. Prefix rollup
   * rows aggregate across tasks and carry none.
   */
  taskStats?: Maybe<CatalogTaskStats>;
  /**
   * Start of the window this bucket covers, always on a `grain` boundary:
   * the hour for `HOURLY`, midnight for `DAILY`, and day 1 at midnight for
   * `MONTHLY`. The window runs up to, but does not include, the next one.
   */
  timestamp: Scalars['DateTime']['output'];
};

export type CatalogStatsBy = {
  /** Exclusive upper bound, which must fall on a `grain` boundary. */
  end: Scalars['DateTime']['input'];
  /** Time grain to retrieve aggregates stats for. */
  grain: CatalogStatsGrain;
  /**
   * Exact catalog names. A prefix rollup is addressed by its own
   * trailing-slash name, such as `acmeCo/`. A minimum of 1 name is
   * required. A maximum of 100 names are supported.
   */
  names: Array<Scalars['String']['input']>;
  /** Inclusive lower bound, which must fall on a `grain` boundary. */
  start: Scalars['DateTime']['input'];
};

export type CatalogStatsConnection = {
  __typename?: 'CatalogStatsConnection';
  /** A list of edges. */
  edges: Array<CatalogStatsEdge>;
  /** Information to aid in pagination. */
  pageInfo: PageInfo;
};

/** An edge in a connection. */
export type CatalogStatsEdge = {
  __typename?: 'CatalogStatsEdge';
  /** A cursor for use in pagination */
  cursor: Scalars['String']['output'];
  /** The item at the end of the edge */
  node: CatalogStats;
};

/** Time grain at which a bucket aggregates. */
export type CatalogStatsGrain =
  | 'DAILY'
  | 'HOURLY'
  | 'MONTHLY';

/**
 * Combined totals across every task and collection contributing to a bucket.
 *
 * A bucket's name is a task, a collection, or a prefix that rolls up both, so
 * which counters are non-zero depends on what the name refers to. The `ByMe`
 * pair counts what a task moved; the `FromMe` and `ToMe` pair counts what
 * flowed through a collection.
 */
export type CatalogStatsSummary = {
  __typename?: 'CatalogStatsSummary';
  /** Total number of logged errors. */
  errors: Scalars['UInt64']['output'];
  /** Total number of shard failures. */
  failures: Scalars['UInt64']['output'];
  /** The most recent publish timestamp of documents in this collection. */
  lastPublishedAt?: Maybe<Scalars['DateTime']['output']>;
  /**
   * Documents a task read from the collections it sources from. Captures
   * read from no collection, so this covers materializations and
   * derivations.
   */
  readByMe: DocsAndBytes;
  /** Documents read out of a collection by the tasks that source from it. */
  readFromMe: DocsAndBytes;
  /** Total number of transactions that have been successfully processed. */
  txnCount: Scalars['UInt64']['output'];
  /**
   * Cumulative number of metered seconds of task usage, which is what
   * usage billing is drawn from.
   */
  usageSeconds: Scalars['UInt64']['output'];
  /** Total number of logged warnings. */
  warnings: Scalars['UInt64']['output'];
  /**
   * Documents a task wrote to the collections it produces. Materializations
   * write to an endpoint rather than a collection, so this covers captures
   * and derivations.
   */
  writtenByMe: DocsAndBytes;
  /** Documents written into a collection by the tasks that produce it. */
  writtenToMe: DocsAndBytes;
};

/**
 * Per-task-kind breakouts. A given row populates at most one of these, since a
 * task is a capture, a derivation, or a materialization.
 */
export type CatalogTaskStats = {
  __typename?: 'CatalogTaskStats';
  /**
   * List of stats for bindings of a capture task.
   * Each entry represents stats for a single binding.
   */
  capture: Array<CaptureBindingStats>;
  /** Derivation stats. */
  derive?: Maybe<DeriveStats>;
  /**
   * List of stats for bindings of a materialization task.
   * Each entry represents stats for a single binding.
   */
  materialize: Array<MaterializeBindingStats>;
};

export type CatalogType =
  | 'capture'
  | 'collection'
  | 'materialization'
  | 'test';

export type ChargeStatus =
  | 'FAILED'
  | 'PENDING'
  | 'SUCCEEDED';

/** How usage-based invoices are collected. */
export type CollectionMethod =
  | 'CHARGE_DEFAULT_PAYMENT_METHOD'
  | 'SEND_INVOICE';

/** A command run in a sandbox. */
export type Command = {
  __typename?: 'Command';
  command: Scalars['String']['output'];
  /** Null until the command exits (crashed commands may not record their exit code) */
  exitCode?: Maybe<Scalars['Int']['output']>;
  id: Scalars['Id']['output'];
  requestedAt: Scalars['DateTime']['output'];
  /** Poll stderr with this `path` and `sandboxFileRead`. */
  stderrPath: Scalars['String']['output'];
  /** Poll stdout with this `path` and `sandboxFileRead`. */
  stdoutPath: Scalars['String']['output'];
};

/** Result of checking storage health for a catalog prefix. */
export type ConnectionHealthTestResult = {
  __typename?: 'ConnectionHealthTestResult';
  /** Whether all health checks passed. */
  allPassed: Scalars['Boolean']['output'];
  /** The catalog prefix for which storage health was checked. */
  catalogPrefix: Scalars['Prefix']['output'];
  /** Individual health check results for each data plane and store combination. */
  results: Array<StorageHealthItem>;
};

/**
 * A connector from the Estuary connector catalog, identified by its OCI image
 * name (e.g. "ghcr.io/estuary/source-postgres"). Use `defaultSpec` to get the
 * configuration schemas for the blessed image tag, or `spec(imageTag)` for a
 * specific version.
 */
export type Connector = {
  __typename?: 'Connector';
  /** Timestamp of when the connector was first created */
  createdAt: Scalars['DateTime']['output'];
  /**
   * The blessed image tag for newly created tasks using this connector.
   * Resolved as the lexicographically highest image tag among tags with
   * a complete spec, e.g. `:v2` wins over `:v1`, `:v1` wins over `:dev`.
   */
  defaultImageTag?: Maybe<Scalars['String']['output']>;
  /**
   * The spec for this connector's default (blessed) image tag. This is the
   * spec that should be used when configuring newly created tasks.
   */
  defaultSpec?: Maybe<ConnectorSpec>;
  /** A string that contains a list of connector details (latency, batch, etc.) */
  detail?: Maybe<Scalars['String']['output']>;
  /** Link to an external site with more information about the endpoint */
  externalUrl: Scalars['String']['output'];
  /** Unique id of the connector */
  id: Scalars['Id']['output'];
  /** Name of the connector's OCI (Docker) container image, for example "ghcr.io/estuary/source-postgres" */
  imageName: Scalars['String']['output'];
  /** The connector's logo image, represented as a URL per locale */
  logoUrl?: Maybe<Scalars['String']['output']>;
  /** The protocol of this connector (capture or materialization). */
  protocol?: Maybe<ConnectorProto>;
  /** Whether this connector should appear in a promoted position in connector listings */
  recommended: Scalars['Boolean']['output'];
  /** Look up the spec for a specific image tag of this connector. */
  spec?: Maybe<ConnectorSpec>;
  /** The title, a few words at most */
  title?: Maybe<Scalars['String']['output']>;
};


/**
 * A connector from the Estuary connector catalog, identified by its OCI image
 * name (e.g. "ghcr.io/estuary/source-postgres"). Use `defaultSpec` to get the
 * configuration schemas for the blessed image tag, or `spec(imageTag)` for a
 * specific version.
 */
export type ConnectorSpecArgs = {
  imageTag: Scalars['String']['input'];
};

export type ConnectorConnection = {
  __typename?: 'ConnectorConnection';
  /** A list of edges. */
  edges: Array<ConnectorEdge>;
  /** Information to aid in pagination. */
  pageInfo: PageInfo;
};

/** An edge in a connection. */
export type ConnectorEdge = {
  __typename?: 'ConnectorEdge';
  /** A cursor for use in pagination */
  cursor: Scalars['String']['output'];
  /** The item at the end of the edge */
  node: Connector;
};

/**
 * The type of task that the connector is used for. Derivation connectors
 * exist but are not yet represented in this API.
 */
export type ConnectorProto =
  | 'capture'
  | 'materialization';

/**
 * The resolved specification for a connector at a particular image tag.
 * Includes the JSON schemas needed to configure the connector's endpoint
 * and resources.
 */
export type ConnectorSpec = {
  __typename?: 'ConnectorSpec';
  /** The default interval between invocations of a capture using this connector. Formatted as HH:MM:SS. Only applicable to non-streaming (polling) capture connectors. */
  defaultCaptureInterval?: Maybe<Scalars['String']['output']>;
  /** Whether backfill should be disabled for this connector */
  disableBackfill: Scalars['Boolean']['output'];
  /** URL pointing to the documentation page for this connector */
  documentationUrl?: Maybe<Scalars['String']['output']>;
  /** Endpoint configuration JSON Schema. Returned as raw JSON because JSON Schema is a recursive format that cannot be meaningfully decomposed into GraphQL fields. */
  endpointSpecSchema?: Maybe<Scalars['JSON']['output']>;
  /**
   * The database ID of the connector_tags row backing this spec.
   * @deprecated Not intended to be part of the public API. To be removed once downstream components no longer depend on this field.
   */
  id: Scalars['Id']['output'];
  /**
   * The OCI Image tag this spec was resolved from, including the leading `:`. For example `:v1`.
   * This may differ from the requested tag if the request fell back to the default.
   */
  imageTag: Scalars['String']['output'];
  /** The protocol of the connector (capture or materialization) */
  protocol?: Maybe<ConnectorProto>;
  /** Resource configuration JSON Schema. Returned as raw JSON because JSON Schema is a recursive format that cannot be meaningfully decomposed into GraphQL fields. */
  resourceSpecSchema?: Maybe<Scalars['JSON']['output']>;
};

/** The shape of a connector status, which matches that of an ops::Log. */
export type ConnectorStatus = {
  __typename?: 'ConnectorStatus';
  /**
   * Arbitrary JSON that can be used to communicate additional details. The
   * specific fields and their meanings are entirely up to the connector.
   */
  fields: Scalars['JSONObject']['output'];
  /** The message is meant to be presented to users, and may use Markdown formatting. */
  message: Scalars['String']['output'];
  /** The shard that last updated the status */
  shard: ShardRef;
  /** The time at which the status was last updated */
  ts: Scalars['DateTime']['output'];
};

/** Filters for the paginated `connectors` query. */
export type ConnectorsFilter = {
  /** Filter by connector protocol. Only connectors with at least one version matching this protocol will be returned. */
  protocol?: InputMaybe<ProtocolFilter>;
  /** Filter by whether the connector is recommended. */
  recommended?: InputMaybe<Scalars['Boolean']['input']>;
};

export type ContractPlan = {
  __typename?: 'ContractPlan';
  collectionMethod: CollectionMethod;
  /** Data processing prices, per GB. */
  dataTiers: Array<PricingTier>;
  paymentProvider: PaymentProvider;
  /** Task usage prices, per task hour. */
  usageTiers: Array<PricingTier>;
};

/** Status info related to the controller */
export type Controller = {
  __typename?: 'Controller';
  /** Present for captures, collections, and materializations. */
  abandon?: Maybe<AbandonStatus>;
  /** Present for captures, collections, and materializations. */
  activation?: Maybe<ActivationStatus>;
  alerts?: Maybe<Scalars['JSONObject']['output']>;
  /**
   * Auto-disabled bindings that remain disabled.
   * Only present for materializations.
   */
  autoDisabledBindings?: Maybe<Array<AutoDisabledBinding>>;
  /** Only present for captures that use `autoDiscover`. */
  autoDiscover?: Maybe<AutoDiscoverStatus>;
  /**
   * Only present for captures or materializations that update their own endpoint configurations
   * (typically just captures that need to refres OAuth tokens).
   */
  configUpdate?: Maybe<PendingConfigUpdateStatus>;
  error?: Maybe<Scalars['String']['output']>;
  failures: Scalars['Int']['output'];
  /** Only present for collections that use the inferred schema. */
  inferredSchema?: Maybe<InferredSchemaStatus>;
  nextRun?: Maybe<Scalars['DateTime']['output']>;
  /** Present for all catalog types */
  publications?: Maybe<PublicationStatus>;
  /** Only present for materializations that use `sources`. */
  sourceCapture?: Maybe<SourceCaptureStatus>;
  updatedAt: Scalars['DateTime']['output'];
};

export type CreateApiKeyResult = {
  __typename?: 'CreateApiKeyResult';
  id: Scalars['Id']['output'];
  /**
   * The bearer credential, returned exactly once. Present it as an
   * `Authorization: Bearer` token or exchange it at `POST /api/v1/auth/token`.
   */
  secret: Scalars['Sensitive']['output'];
  /**
   * The owning account in its post-mint state, so the new token merges into
   * client caches without a follow-up query.
   */
  serviceAccount: ServiceAccount;
};

export type CreateBillingSetupIntentPayload = {
  __typename?: 'CreateBillingSetupIntentPayload';
  clientSecret: Scalars['Sensitive']['output'];
};

/** Result of creating a storage mapping. */
export type CreateStorageMappingResult = {
  __typename?: 'CreateStorageMappingResult';
  /**
   * The catalog prefix for which the storage mapping was created.
   * @deprecated Use storageMapping.catalogPrefix instead.
   */
  catalogPrefix: Scalars['Prefix']['output'];
  /** The newly created storage mapping. */
  storageMapping: StorageMapping;
};

/** A data plane where tasks execute and collections are stored. */
export type DataPlane = {
  __typename?: 'DataPlane';
  /** AWS IAM user ARN for this data-plane. */
  awsIamUserArn?: Maybe<Scalars['String']['output']>;
  /**
   * AWS PrivateLink endpoint provisioning results, opaque JSON exported by
   * the data-plane controller. Empty when no AWS endpoints are provisioned,
   * or when the caller lacks `ViewDataPlanePrivateNetworking`.
   */
  awsLinkEndpoints: Array<Scalars['JSON']['output']>;
  /** Azure application client ID for this data-plane. */
  azureApplicationClientId?: Maybe<Scalars['String']['output']>;
  /** Azure application name for this data-plane. */
  azureApplicationName?: Maybe<Scalars['String']['output']>;
  /**
   * Azure Private Link endpoint provisioning results, opaque JSON. Empty when
   * the caller lacks `ViewDataPlanePrivateNetworking`.
   */
  azureLinkEndpoints: Array<Scalars['JSON']['output']>;
  /** CIDR blocks for this data-plane. */
  cidrBlocks: Array<Scalars['String']['output']>;
  /** Whether this data plane is closed to new selection. */
  closed: Scalars['Boolean']['output'];
  /** Cloud provider where this data-plane is hosted. */
  cloudProvider: DataPlaneCloudProvider;
  /** Fully-qualified domain name of this data-plane. */
  fqdn: Scalars['String']['output'];
  /**
   * GCP Private Service Connect endpoint provisioning results, opaque JSON.
   * Empty when the caller lacks `ViewDataPlanePrivateNetworking`.
   */
  gcpPscEndpoints: Array<Scalars['JSON']['output']>;
  /** GCP service account email for this data-plane. */
  gcpServiceAccountEmail?: Maybe<Scalars['String']['output']>;
  /**
   * Unique id of this data-plane, as referenced by a `LiveSpec`'s
   * `dataPlaneId`.
   */
  id: Scalars['Id']['output'];
  /** Whether this is a public data-plane. */
  isPublic: Scalars['Boolean']['output'];
  /** Name of this data-plane under the catalog namespace. */
  name: Scalars['String']['output'];
  /**
   * Configured private links for this data-plane, each with its
   * controller-observed provisioning status. Mutating links (via
   * `addDataPlanePrivateLink` and friends) triggers reconvergence by the
   * data-plane controller. Returns an empty list to callers that lack the
   * `ViewDataPlanePrivateNetworking` capability bit on this data plane.
   */
  privateLinks: Array<PrivateLink>;
  /** Address of reactors within the data-plane. */
  reactorAddress: Scalars['String']['output'];
  /**
   * Cloud region where this data-plane is hosted.
   * For example: "us-east-1" (AWS), "us-central1" (GCP), "eastus" (Azure).
   */
  region: Scalars['String']['output'];
  /** Tag (cluster) identifier within the region. */
  tag: Scalars['String']['output'];
  /**
   * The highest legacy tier whose capability bits the current user holds
   * at this data plane's name.
   * @deprecated Use `PrefixRef.capabilityBundles` instead.
   */
  userCapability: Capability;
};

/** Cloud provider where the data plane is hosted. */
export type DataPlaneCloudProvider =
  | 'AWS'
  | 'AZURE'
  | 'GCP'
  | 'LOCAL';

export type DataPlaneConnection = {
  __typename?: 'DataPlaneConnection';
  /** A list of edges. */
  edges: Array<DataPlaneEdge>;
  /** Information to aid in pagination. */
  pageInfo: PageInfo;
};

/** An edge in a connection. */
export type DataPlaneEdge = {
  __typename?: 'DataPlaneEdge';
  /** A cursor for use in pagination */
  cursor: Scalars['String']['output'];
  /** The item at the end of the edge */
  node: DataPlane;
};

/**
 * Filter for the `dataPlanes` query. Each field is optional and only
 * narrows results. A filter cannot show data planes the caller cannot read.
 */
export type DataPlanesFilter = {
  /** Filter on the `closed` flag. */
  closed?: InputMaybe<BoolFilter>;
  /**
   * Match data planes by id, such as a `LiveSpec`'s `dataPlaneId`.
   * Unknown or unauthorized ids are silently dropped.
   */
  id?: InputMaybe<IdFilter>;
  /**
   * Filter on the `public` flag, which is derived from the data plane's
   * name prefix (`ops/dp/public/` vs `ops/dp/private/`).
   */
  public?: InputMaybe<BoolFilter>;
  /**
   * Match data planes by tenant. Only data planes whose name prefix matches the tenant are returned.
   * All public data planes are considered to match all tenants. Unknown tenants are ignored and only
   * public data planes are returned.
   */
  tenant?: InputMaybe<StringFilter>;
};

export type DateFilter = {
  gt?: InputMaybe<Scalars['NaiveDate']['input']>;
  lt?: InputMaybe<Scalars['NaiveDate']['input']>;
};

/**
 * Stats for a derivation. A derivation has a single output collection, so
 * unlike captures and materializations there is one block rather than a list.
 */
export type DeriveStats = {
  __typename?: 'DeriveStats';
  /** The most recent publish timestamp of documents written to the derived collection. */
  lastPublishedAt?: Maybe<Scalars['DateTime']['output']>;
  /** Documents written to the derived collection, after combining. */
  out?: Maybe<DocsAndBytes>;
  /** Documents published by the connector, before combining. */
  published?: Maybe<DocsAndBytes>;
  /** List of metrics for the transforms in this derivation. */
  transforms: Array<DeriveTransformStats>;
};

/**
 * Stats for one transform of a derivation. Unlike the capture and materialize
 * breakouts, these are keyed by transform name, and the collection read is a
 * separate field.
 */
export type DeriveTransformStats = {
  __typename?: 'DeriveTransformStats';
  /**
   * Bytes behind across the transform's source journals. A historical row
   * that predates this counter reports zero, indistinguishable from a
   * transform that is genuinely caught up.
   */
  bytesBehind: Scalars['UInt64']['output'];
  /** Input documents that were read by this transform. */
  input?: Maybe<DocsAndBytes>;
  /** The most recent publish timestamp from the source documents that were read by this transform. */
  lastSourcePublishedAt?: Maybe<Scalars['DateTime']['output']>;
  /** The name of the collection that this transform sourced from. */
  source: Scalars['String']['output'];
  /** The transform name. */
  transform: Scalars['String']['output'];
};

/** An asynchronous capture discovery that merges its results into a draft. */
export type Discover = {
  __typename?: 'Discover';
  captureName: Scalars['Name']['output'];
  createdAt: Scalars['DateTime']['output'];
  dataPlaneName: Scalars['String']['output'];
  draftId: Scalars['Id']['output'];
  /** Errors currently recorded on the associated draft. */
  errors: Array<Error>;
  id: Scalars['Id']['output'];
  /**
   * Discovery logs in timestamp order. Pagination is best effort, and logs
   * may arrive after discovery completes.
   * `first` controls page size and cannot exceed 1000 log lines.
   */
  logs: LogLineConnection;
  status: DiscoverStatus;
  updatedAt: Scalars['DateTime']['output'];
};


/** An asynchronous capture discovery that merges its results into a draft. */
export type DiscoverLogsArgs = {
  after?: InputMaybe<Scalars['String']['input']>;
  first?: InputMaybe<Scalars['Int']['input']>;
};

/** A capture binding that has changed as a result of a discover */
export type DiscoverChange = {
  __typename?: 'DiscoverChange';
  /** Whether the capture binding is disabled. */
  disable: Scalars['Boolean']['output'];
  /** Identifies the resource in the source system that this change pertains to. */
  resourcePath: Array<Scalars['String']['output']>;
  /** The target collection of the capture binding that was changed. */
  target: Scalars['Collection']['output'];
};

export type DiscoverStatus =
  | 'DEPRECATED_BACKGROUND'
  | 'DISCOVER_FAILED'
  | 'IMAGE_FORBIDDEN'
  | 'MERGE_FAILED'
  | 'NOT_AUTHORIZED'
  | 'NO_DATA_PLANE'
  | 'PULL_FAILED'
  /** The discover is queued or in progress. */
  | 'QUEUED'
  | 'SUCCESS'
  | 'TAG_FAILED'
  | 'WRONG_PROTOCOL';

/** A count of documents and their cumulative size. */
export type DocsAndBytes = {
  __typename?: 'DocsAndBytes';
  /** Cumulative total size of the documents, in bytes. */
  bytesTotal: Scalars['UInt64']['output'];
  /** The count of JSON documents. */
  docsTotal: Scalars['UInt64']['output'];
};

/**
 * A draft change-set of Flow catalog specifications.
 * Only its owner can access it; catalog edit permissions are checked when
 * publishing.
 */
export type Draft = {
  __typename?: 'Draft';
  createdAt: Scalars['DateTime']['output'];
  /** Description of this draft. */
  detail?: Maybe<Scalars['String']['output']>;
  /**
   * Errors found while validating, testing, or publishing this draft.
   * Staging and unstaging specifications do not clear these errors, so they
   * may describe an earlier version of the draft.
   */
  errors: Array<Error>;
  id: Scalars['Id']['output'];
  /** Number of staged specifications. */
  numSpecs: Scalars['Int']['output'];
  /** Staged specifications, in catalog-name order. */
  specs: DraftSpecConnection;
  updatedAt: Scalars['DateTime']['output'];
};


/**
 * A draft change-set of Flow catalog specifications.
 * Only its owner can access it; catalog edit permissions are checked when
 * publishing.
 */
export type DraftSpecsArgs = {
  after?: InputMaybe<Scalars['String']['input']>;
  first?: InputMaybe<Scalars['Int']['input']>;
};

export type DraftConnection = {
  __typename?: 'DraftConnection';
  /** A list of edges. */
  edges: Array<DraftEdge>;
  /** Information to aid in pagination. */
  pageInfo: PageInfo;
};

/** An edge in a connection. */
export type DraftEdge = {
  __typename?: 'DraftEdge';
  /** A cursor for use in pagination */
  cursor: Scalars['String']['output'];
  /** The item at the end of the edge */
  node: Draft;
};

/** A proposed catalog specification of a draft. */
export type DraftSpec = {
  __typename?: 'DraftSpec';
  catalogName: Scalars['Name']['output'];
  catalogType?: Maybe<CatalogType>;
  /** Description of the staged change. */
  detail?: Maybe<Scalars['String']['output']>;
  /**
   * Publication precondition: publishing fails if the live specification's
   * `lastPubId` differs. The zero ID requires that no live specification
   * exists; null imposes no precondition.
   */
  expectPubId?: Maybe<Scalars['Id']['output']>;
  /**
   * Whether the staged specification is textually identical to the published
   * one, so that a no-op can be told apart from a real edit. The comparison is
   * over the serialized specification, so a reordered document reads as changed.
   * False if no live specification exists or the caller lacks CatalogRead on it.
   */
  isUnchanged: Scalars['Boolean']['output'];
  /**
   * Last publication ID which updated the live specification, or null if
   * it does not exist or the caller lacks CatalogRead on its name.
   */
  lastPubId?: Maybe<Scalars['Id']['output']>;
  /**
   * A serialized catalog specification. Null, together with a null
   * `catalogType`, stages deletion of the specification when this draft is
   * published.
   */
  model?: Maybe<Scalars['JSON']['output']>;
  updatedAt: Scalars['DateTime']['output'];
};

export type DraftSpecConnection = {
  __typename?: 'DraftSpecConnection';
  /** A list of edges. */
  edges: Array<DraftSpecEdge>;
  /** Information to aid in pagination. */
  pageInfo: PageInfo;
};

/** An edge in a connection. */
export type DraftSpecEdge = {
  __typename?: 'DraftSpecEdge';
  /** A cursor for use in pagination */
  cursor: Scalars['String']['output'];
  /** The item at the end of the edge */
  node: DraftSpec;
};

export type DraftSpecInput = {
  catalogName: Scalars['Name']['input'];
  catalogType?: InputMaybe<CatalogType>;
  /**
   * Description of the staged change. Omission or null clears the previous
   * description.
   */
  detail?: InputMaybe<Scalars['String']['input']>;
  /**
   * Require the live specification's `lastPubId` to match when publishing.
   * When editing an existing specification, copy its `lastPubId` here to
   * prevent publication from overwriting intervening changes.
   * The zero ID requires that no live specification exists. Omitting this
   * field or passing null clears any previously staged precondition.
   */
  expectPubId?: InputMaybe<Scalars['Id']['input']>;
  /**
   * The catalog specification to stage. Null, together with a null `catalogType`,
   * stages a deletion of the live specification instead.
   *
   * Both fields are required to be present. Omitting either is an error
   * rather than a deletion, so a partial input cannot silently become one.
   */
  model?: InputMaybe<Scalars['JSON']['input']>;
};

export type EffectiveAlertConfig = {
  __typename?: 'EffectiveAlertConfig';
  config: Scalars['JSON']['output'];
  provenance: Array<FieldProvenance>;
};

/** A generic error that can be associated with a particular draft spec for a given operation. */
export type Error = {
  __typename?: 'Error';
  catalogName: Scalars['String']['output'];
  /** Description of the error. */
  detail: Scalars['String']['output'];
  /** Location scope of the error within the draft. */
  scope?: Maybe<Scalars['String']['output']>;
};

export type FieldProvenance = {
  __typename?: 'FieldProvenance';
  path: Scalars['String']['output'];
  source?: Maybe<Scalars['String']['output']>;
};

export type FileRead = {
  __typename?: 'FileRead';
  base64: Scalars['String']['output'];
  offset: Scalars['Int']['output'];
  utf8: Scalars['String']['output'];
};

/**
 * A flattened fragment store. Fields which don't apply to the
 * store's `provider` are null.
 */
export type FragmentStore = {
  __typename?: 'FragmentStore';
  /** Azure tenant ID which owns the storage account. Null for non-Azure stores. */
  accountTenantId?: Maybe<Scalars['String']['output']>;
  /** Bucket into which data is stored. Null for Azure stores. */
  bucket?: Maybe<Scalars['String']['output']>;
  /** Azure container name. Null for non-Azure stores. */
  containerName?: Maybe<Scalars['String']['output']>;
  /** Address of the S3-compatible storage endpoint. Null for non-Custom stores. */
  endpoint?: Maybe<Scalars['String']['output']>;
  /** Whether this store uses an Estuary trial bucket. */
  isTrial: Scalars['Boolean']['output'];
  /** Optional prefix of keys written to the store. */
  prefix?: Maybe<Scalars['String']['output']>;
  /** Storage provider of this store. */
  provider: FragmentStoreProvider;
  /** AWS region of the bucket. Null for GCS, Azure, and Custom stores. */
  region?: Maybe<Scalars['String']['output']>;
  /** Azure storage account name. Null for non-Azure stores. */
  storageAccountName?: Maybe<Scalars['String']['output']>;
};

/** Storage provider of a fragment store. */
export type FragmentStoreProvider =
  | 'AZURE'
  | 'CUSTOM'
  | 'GCS'
  | 'S3';

export type GcpPrivateServiceConnect = {
  __typename?: 'GCPPrivateServiceConnect';
  allPorts: Scalars['Boolean']['output'];
  dnsRecordNames: Array<Scalars['String']['output']>;
  dnsZoneName: Scalars['String']['output'];
  region: Scalars['String']['output'];
  serviceAttachment: Scalars['String']['output'];
};

export type GcpPrivateServiceConnectInput = {
  allPorts?: Scalars['Boolean']['input'];
  dnsRecordNames: Array<Scalars['String']['input']>;
  dnsZoneName: Scalars['String']['input'];
  region: Scalars['String']['input'];
  serviceAttachment: Scalars['String']['input'];
};

export type IdFilter = {
  /** Match any id in this non-empty set. */
  in?: InputMaybe<Array<Scalars['Id']['input']>>;
};

/** A schema inferred from the documents of a collection. */
export type InferredSchema = {
  __typename?: 'InferredSchema';
  /** The md5 of the inferred schema. */
  md5: Scalars['String']['output'];
  /** The inferred JSON schema. */
  schema: Scalars['JSON']['output'];
};

/** Status of the inferred schema */
export type InferredSchemaStatus = {
  __typename?: 'InferredSchemaStatus';
  /**
   * The md5 of the inferred schema that will next be applied. If this is
   * present, it indicates that the controller is waiting on a cooldown
   * period before publishing this inferred schema.
   */
  nextMd5?: Maybe<Scalars['String']['output']>;
  /**
   * The time of the next scheduled inferred schema update. If this is
   * present, it indicates that the controller is waiting on a cooldown
   * period before publishing the inferred schema, and represents the
   * approximate time of the next update.
   */
  nextUpdateAfter?: Maybe<Scalars['DateTime']['output']>;
  /**
   * The time at which the inferred schema was last published. This will only
   * be present if the inferred schema was published at least once.
   */
  schemaLastUpdated?: Maybe<Scalars['DateTime']['output']>;
  /**
   * The md5 sum of the inferred schema that was last published.
   * Because the publications handler updates the model instead of the controller, it's
   * technically possible for the published inferred schema to be more recent than the one
   * corresponding to this hash. If that happens, we would expect a subsequent publication
   * on the next controller run, which would update the hash but not actually modify the schema.
   */
  schemaMd5?: Maybe<Scalars['String']['output']>;
};

export type InternalPlan = {
  __typename?: 'InternalPlan';
  detail?: Maybe<Scalars['String']['output']>;
};

/** An invite link that grants access to a catalog prefix. */
export type InviteLink = {
  __typename?: 'InviteLink';
  /**
   * The legacy tier granted by this invite link.
   * @deprecated Use `InviteLink.capabilityBundles` instead.
   */
  capability: Capability;
  /** Capability bundles granted by this invite link. */
  capabilityBundles: Array<CapabilityBundle>;
  /** The catalog prefix this invite link grants access to. */
  catalogPrefix: Scalars['Prefix']['output'];
  /** When this invite link was created. */
  createdAt: Scalars['DateTime']['output'];
  /** Optional description of this invite link. */
  detail?: Maybe<Scalars['String']['output']>;
  /** Whether this invite link can only be used once. */
  singleUse: Scalars['Boolean']['output'];
  /**
   * The SSO provider ID for the invite's tenant, if any.
   * When present, the frontend should route the user directly into the SSO
   * flow using this provider ID (e.g. via `supabase.auth.signInWithSSO`).
   */
  ssoProviderId?: Maybe<Scalars['UUID']['output']>;
  /** The secret token for this invite link. */
  token: Scalars['UUID']['output'];
};

export type InviteLinkConnection = {
  __typename?: 'InviteLinkConnection';
  /** A list of edges. */
  edges: Array<InviteLinkEdge>;
  /** Information to aid in pagination. */
  pageInfo: PageInfo;
};

/** An edge in a connection. */
export type InviteLinkEdge = {
  __typename?: 'InviteLinkEdge';
  /** A cursor for use in pagination */
  cursor: Scalars['String']['output'];
  /** The item at the end of the edge */
  node: InviteLink;
};

/**
 * Composable filter for the `inviteLinks` query. Every field is optional and
 * only narrows the result set; the caller's admin scope is enforced
 * independently, so a filter can never widen what a caller may see.
 */
export type InviteLinksFilter = {
  catalogPrefix?: InputMaybe<PrefixFilter>;
  singleUse?: InputMaybe<BoolFilter>;
};

export type Invoice = {
  __typename?: 'Invoice';
  amountDue?: Maybe<Scalars['Int']['output']>;
  dateEnd: Scalars['String']['output'];
  dateStart: Scalars['String']['output'];
  extra: Scalars['JSON']['output'];
  hostedInvoiceUrl?: Maybe<Scalars['String']['output']>;
  invoicePdf?: Maybe<Scalars['String']['output']>;
  invoiceType: InvoiceType;
  lineItems: Scalars['JSON']['output'];
  paymentDetails?: Maybe<InvoicePaymentDetails>;
  status?: Maybe<Scalars['String']['output']>;
  subtotal: Scalars['Int']['output'];
};

export type InvoiceConnection = {
  __typename?: 'InvoiceConnection';
  /** A list of edges. */
  edges: Array<InvoiceEdge>;
  /** A list of nodes. */
  nodes: Array<Invoice>;
  /** Information to aid in pagination. */
  pageInfo: PageInfo;
};

/** An edge in a connection. */
export type InvoiceEdge = {
  __typename?: 'InvoiceEdge';
  /** A cursor for use in pagination */
  cursor: Scalars['String']['output'];
  /** The item at the end of the edge */
  node: Invoice;
};

export type InvoiceFilter = {
  dateEnd?: InputMaybe<DateFilter>;
  dateStart?: InputMaybe<DateFilter>;
  invoiceType?: InputMaybe<InvoiceTypeFilter>;
};

export type InvoicePaymentDetails = {
  __typename?: 'InvoicePaymentDetails';
  card?: Maybe<CardPaymentMethodDetails>;
  receiptUrl?: Maybe<Scalars['String']['output']>;
  status: ChargeStatus;
  usBankAccount?: Maybe<UsBankAccountPaymentMethodDetails>;
};

export type InvoiceType =
  | 'FINAL'
  | 'MANUAL'
  | 'PREVIEW';

export type InvoiceTypeFilter = {
  eq?: InputMaybe<InvoiceType>;
};

/** The status of a publication. */
export type JobStatus = {
  __typename?: 'JobStatus';
  lockFailures: Array<LockFailure>;
  type: StatusType;
};

export type LegalConsentVersion = {
  eq?: InputMaybe<Scalars['Int']['input']>;
  gte?: InputMaybe<Scalars['Int']['input']>;
};

export type LegalTerms = {
  __typename?: 'LegalTerms';
  id: Scalars['Id']['output'];
  text: Scalars['String']['output'];
  type: LegalTermsType;
  version: Scalars['Int']['output'];
};

export type LegalTermsType =
  /** Master Services Agreement. */
  | 'MSA'
  /** Consent to use sandboxes. */
  | 'SANDBOX';

export type LiveSpec = {
  __typename?: 'LiveSpec';
  builtSpec?: Maybe<Scalars['JSON']['output']>;
  catalogName: Scalars['String']['output'];
  catalogType: CatalogType;
  createdAt: Scalars['DateTime']['output'];
  dataPlaneId: Scalars['Id']['output'];
  /** Name of the data-plane of `dataPlaneId`. */
  dataPlaneName?: Maybe<Scalars['String']['output']>;
  /**
   * The fully-resolved effective alert config for this task, merging all
   * ancestor prefix layers and controller defaults.
   */
  effectiveAlertConfig: EffectiveAlertConfig;
  /**
   * The current inferred schema of this collection. Null if this spec is
   * not a collection, or if no schema has been inferred for it.
   */
  inferredSchema?: Maybe<InferredSchema>;
  isDisabled: Scalars['Boolean']['output'];
  lastBuildId: Scalars['Id']['output'];
  lastPubId: Scalars['Id']['output'];
  liveSpecId: Scalars['Id']['output'];
  model?: Maybe<Scalars['JSON']['output']>;
  /**
   * Returns a list of live specs that read from this spec. This will always
   * be empty if this spec is a not a collection.
   */
  readBy?: Maybe<LiveSpecRefConnection>;
  readsFrom?: Maybe<LiveSpecRefConnection>;
  sourceCapture?: Maybe<LiveSpecRef>;
  updatedAt: Scalars['DateTime']['output'];
  writesTo?: Maybe<LiveSpecRefConnection>;
  /**
   * Returns a list of live specs that write to this spec. This will always
   * be empty if this spec is a not a collection.
   */
  writtenBy?: Maybe<LiveSpecRefConnection>;
};


export type LiveSpecReadByArgs = {
  after?: InputMaybe<Scalars['String']['input']>;
  before?: InputMaybe<Scalars['String']['input']>;
  first?: InputMaybe<Scalars['Int']['input']>;
  last?: InputMaybe<Scalars['Int']['input']>;
};


export type LiveSpecReadsFromArgs = {
  after?: InputMaybe<Scalars['String']['input']>;
  before?: InputMaybe<Scalars['String']['input']>;
  first?: InputMaybe<Scalars['Int']['input']>;
  last?: InputMaybe<Scalars['Int']['input']>;
};


export type LiveSpecWritesToArgs = {
  after?: InputMaybe<Scalars['String']['input']>;
  before?: InputMaybe<Scalars['String']['input']>;
  first?: InputMaybe<Scalars['Int']['input']>;
  last?: InputMaybe<Scalars['Int']['input']>;
};


export type LiveSpecWrittenByArgs = {
  after?: InputMaybe<Scalars['String']['input']>;
  before?: InputMaybe<Scalars['String']['input']>;
  first?: InputMaybe<Scalars['Int']['input']>;
  last?: InputMaybe<Scalars['Int']['input']>;
};

/** Represents a reference from one live spec to another. */
export type LiveSpecRef = {
  __typename?: 'LiveSpecRef';
  /** Returns all alerts that are currently firing for this live spec. */
  activeAlerts?: Maybe<Array<Alert>>;
  /**
   * Returns the history of resolved alerts for this live spec. Alerts are
   * returned in reverse chronological order based on the `firedAt`
   * timestamp, and are paginated.
   */
  alertHistory?: Maybe<AlertConnection>;
  /** The catalog_name of the referent. */
  catalogName: Scalars['Name']['output'];
  /** Information about the most recent publication of the spec */
  lastPublication?: Maybe<SpecPublicationHistoryItem>;
  /** Returns the live spec that the reference points to, if the user has access to it. */
  liveSpec?: Maybe<LiveSpec>;
  /**
   * The change to this specification recorded by the given publication,
   * or null if no accessible matching record exists. This is an exact lookup,
   * not the specification as of a publication that did not change it.
   */
  publicationForId?: Maybe<SpecPublicationHistoryItem>;
  /** The complete history of publications of this spec. */
  publicationHistory?: Maybe<SpecPublicationHistoryItemConnection>;
  /** Returns the status of the live spec. */
  status?: Maybe<LiveSpecStatus>;
  /**
   * The highest legacy tier whose capability bits the user holds at the
   * referent, or null if none. Whether the referent is shown depends only
   * on the `CatalogRead` capability bit.
   * @deprecated Use `PrefixRef.capabilityBundles` instead.
   */
  userCapability?: Maybe<Capability>;
};


/** Represents a reference from one live spec to another. */
export type LiveSpecRefAlertHistoryArgs = {
  before?: InputMaybe<Scalars['String']['input']>;
  last: Scalars['Int']['input'];
};


/** Represents a reference from one live spec to another. */
export type LiveSpecRefPublicationForIdArgs = {
  id: Scalars['Id']['input'];
};


/** Represents a reference from one live spec to another. */
export type LiveSpecRefPublicationHistoryArgs = {
  after?: InputMaybe<Scalars['String']['input']>;
  before?: InputMaybe<Scalars['String']['input']>;
  first?: InputMaybe<Scalars['Int']['input']>;
  last?: InputMaybe<Scalars['Int']['input']>;
};

export type LiveSpecRefConnection = {
  __typename?: 'LiveSpecRefConnection';
  /** A list of edges. */
  edges: Array<LiveSpecRefEdge>;
  /** Information to aid in pagination. */
  pageInfo: PageInfo;
};

/** An edge in a connection. */
export type LiveSpecRefEdge = {
  __typename?: 'LiveSpecRefEdge';
  /** A cursor for use in pagination */
  cursor: Scalars['String']['output'];
  /** The item at the end of the edge */
  node: LiveSpecRef;
};

/** The status of a LiveSpec */
export type LiveSpecStatus = {
  __typename?: 'LiveSpecStatus';
  connector?: Maybe<ConnectorStatus>;
  controller?: Maybe<Controller>;
  summary: Scalars['String']['output'];
  type: StatusSummaryType;
};

/** Input type for querying live specs. */
export type LiveSpecsBy = {
  /** Optionally filter by catalogType */
  catalogType?: InputMaybe<CatalogType>;
  /** Optionally filter by dataPlane name */
  dataPlaneName?: InputMaybe<Scalars['Name']['input']>;
  /** Fetch live specs by name. Required if `prefix` is empty */
  names?: InputMaybe<Array<Scalars['Name']['input']>>;
  /** Fetch live specs by prefix. Required if `names` is empty */
  prefix?: InputMaybe<Scalars['Prefix']['input']>;
};

/**
 * Represents an optimistic lock failure when trying to update a specification.
 * This typically means that an expectPubId was not matched, implying that
 * another publication has applied a conflicting update to this specification
 * since it was last fetched.
 */
export type LockFailure = {
  __typename?: 'LockFailure';
  /** The actual id that was found. */
  actual?: Maybe<Scalars['Id']['output']>;
  /** The name of the spec that failed the optimistic concurrency check. */
  catalogName: Scalars['String']['output'];
  /**
   * The expected id (either `last_pub_id` or `last_build_id`) that was not
   * matched.
   */
  expected: Scalars['Id']['output'];
};

export type LogLine = {
  __typename?: 'LogLine';
  line: Scalars['String']['output'];
  loggedAt: Scalars['DateTime']['output'];
  stream: Scalars['String']['output'];
};

export type LogLineConnection = {
  __typename?: 'LogLineConnection';
  /** A list of edges. */
  edges: Array<LogLineEdge>;
  /** Information to aid in pagination. */
  pageInfo: PageInfo;
};

/** An edge in a connection. */
export type LogLineEdge = {
  __typename?: 'LogLineEdge';
  /** A cursor for use in pagination */
  cursor: Scalars['String']['output'];
  /** The item at the end of the edge */
  node: LogLine;
};

/** Stats for one binding of a materialization, keyed by its source collection. */
export type MaterializeBindingStats = {
  __typename?: 'MaterializeBindingStats';
  /**
   * Bytes behind across the binding's source journals. A historical row
   * that predates this counter reports zero, indistinguishably from a
   * binding that is genuinely caught up.
   */
  bytesBehind: Scalars['UInt64']['output'];
  /** The collection name. */
  collection: Scalars['String']['output'];
  /**
   * The most recent publish timestamp from the source documents that were
   * read by this binding.
   */
  lastSourcePublishedAt?: Maybe<Scalars['DateTime']['output']>;
  /** Documents loaded from the endpoint. */
  left?: Maybe<DocsAndBytes>;
  /** Documents stored to the endpoint. */
  out?: Maybe<DocsAndBytes>;
  /** Documents read from the source collection. */
  right?: Maybe<DocsAndBytes>;
};

export type MutationRoot = {
  __typename?: 'MutationRoot';
  /**
   * Adds a private link to a private data plane. The data-plane controller
   * converges to provision it on its next poll; the returned link starts
   * `pending`. Requires `ModifyDataPlanePrivateNetworking` on the data plane.
   */
  addDataPlanePrivateLink: PrivateLink;
  /**
   * Add a user_grant to a service account.
   *
   * The caller must hold the `CreateGrant` capability bit on BOTH the
   * account's catalog name and the granted prefix. Adding a grant is grant
   * creation, so the account anchor gates on that same bit, while the
   * per-prefix check prevents a caller from extending an account's access
   * beyond what they could grant anyone. (Human-user grant creation still
   * lives in PostgREST; when it migrates to GraphQL it should gate on this
   * same bit.) `capability` is the legacy tier of the grant.
   *
   * The account's tenant must be paid.
   */
  addServiceAccountGrant: ServiceAccount;
  /**
   * Creates a new alert subscription. Returns an error if there is already
   * an existing subscription for the same prefix and email address.
   */
  createAlertSubscription: AlertSubscription;
  /**
   * Mint a credential for a service account.
   *
   * The credential is a multi-use refresh token owned by the account: its
   * secret never rotates and its validity window of `valid_for` slides with
   * use, like any refresh token. Returns the token id and the bearer secret,
   * which is returned exactly once and cannot be retrieved again. Present it
   * as an `Authorization: Bearer` credential or exchange it for a 1-hour
   * access token via `POST /api/v1/auth/token`.
   *
   * The caller must have CreateApiKey on the account's catalog name. The
   * account's tenant must be paid.
   */
  createApiKey: CreateApiKeyResult;
  createBillingSetupIntent: CreateBillingSetupIntentPayload;
  /**
   * Queue discovery for a capture using its staged or live definition.
   * Discovery updates the given draft with its results.
   */
  createDiscover: Discover;
  /** Create an empty private draft owned by the authenticated caller. */
  createDraft: Draft;
  /**
   * Create an invite link that grants access to a catalog prefix.
   *
   * The caller must hold the `ManageInviteLinks` capability bit on the
   * catalog prefix. `capability` is the legacy tier the link grants.
   * The prefix's tenant must be paid. A self-serve tenant is paid once it
   * has a payment method.
   * Share the returned token with the intended recipient out-of-band.
   */
  createInviteLink: InviteLink;
  /**
   * Queue a publication of the draft `draftId`, which the caller must own.
   * Building, validation and the commit happen afterwards: poll
   * `publication(id)` until `status.type` is no longer `queued`. A successful
   * publication that is not a dry run deletes the draft.
   */
  createPublication: Publication;
  /**
   * Create a refresh token for the authenticated user.
   *
   * Service-account callers are rejected: their API keys are administered
   * via createApiKey and revokeApiKey.
   */
  createRefreshToken: RefreshTokenResult;
  /**
   * Create a service account homed at the specified catalog name, seeded
   * with the given user_grants.
   *
   * `catalogName` is a management anchor: admins of a prefix covering it
   * may manage the account. It determines who may manage the account, not
   * what the account may access. Access is determined solely by the
   * account's user_grants, which may span multiple prefixes.
   *
   * The caller must have CreateServiceAccount on the catalog name AND
   * CreateGrant on each granted prefix. The catalog name's tenant must be
   * paid. A self-serve tenant is paid once it has a payment method. Creates
   * an auth.users row, an
   * internal.service_accounts row, and a user_grants row per requested
   * grant.
   */
  createServiceAccount: ServiceAccount;
  /**
   * Create a storage mapping for the given catalog prefix.
   *
   * This validates that the user has admin access to the catalog prefix,
   * runs health checks to verify that data planes can access the storage buckets,
   * and then saves the storage mapping to the database.
   *
   * All health checks must pass before the storage mapping is created.
   */
  createStorageMapping: CreateStorageMappingResult;
  /** Delete an alert subscription that exactly matches the given prefix and email. */
  deleteAlertSubscription: AlertSubscription;
  deleteBillingPaymentMethod: BillingPaymentMethodPayload;
  /**
   * Discard a draft the caller owns, along with everything staged in it.
   * Returns the deleted ID. Nothing published is affected.
   */
  deleteDraft: Scalars['Id']['output'];
  /**
   * Delete an invite link, revoking it so it can no longer be redeemed.
   *
   * The caller must hold the `ManageInviteLinks` capability bit on the
   * invite link's catalog prefix.
   */
  deleteInviteLink: Scalars['Boolean']['output'];
  /**
   * Delete a secret by name, or every secret under a prefix.
   *
   * Exactly one of `catalogName` or `prefix` must be given; the prefix form
   * is how a recursive delete is expressed. Requires `EditSecret` covering
   * the name or prefix.
   *
   * Returns the names actually deleted, in catalog-name order. Deleting a
   * secret that does not exist is an idempotent no-op that returns an empty
   * list.
   *
   * Tasks referencing a deleted secret keep running: resolution happens when
   * a connector starts, so the dangling reference surfaces at the next start
   * or publication rather than here.
   */
  deleteSecret: Array<Scalars['Name']['output']>;
  /** Accept the latest legal terms of their type. Requires a direct ManageLegal grant and an unrestricted user token. */
  legalAccept: LegalTerms;
  /**
   * Redeem an invite link token, granting the caller the link's legacy tier
   * on its catalog prefix.
   *
   * The invite link's tenant must be paid.
   */
  redeemInviteLink: RedeemInviteLinkResult;
  /**
   * Remove ALL user_grants from a service account, stripping its access in
   * one call and returning the account with `grants: []`.
   *
   * The caller must manage the service account (the `CreateServiceAccount`
   * capability bit on its catalog name). As with removeServiceAccountGrant,
   * no capability bit on the grants' prefixes is required: removal only
   * narrows access, so a manager may clear grants to prefixes they don't
   * themselves administer. Clearing an account that already has no grants
   * is an idempotent no-op.
   */
  removeAllServiceAccountGrants: ServiceAccount;
  /**
   * Removes a private link by id. The controller tears down its endpoint on
   * the next converge. Requires `ModifyDataPlanePrivateNetworking` on the
   * owning data plane. Returns the removed link id.
   */
  removeDataPlanePrivateLink: Scalars['Id']['output'];
  /**
   * Remove a user_grant from a service account, returning the account in its
   * post-removal state.
   *
   * The caller must hold the `CreateServiceAccount` capability bit on the
   * catalog name. Unlike addServiceAccountGrant, no capability bit on the
   * grant's prefix is required: removal only ever narrows the account's
   * access, so managers may remove ANY grant — including grants to
   * prefixes they don't themselves administer.
   *
   * Removal is idempotent: removing a grant the account doesn't hold is a
   * no-op that returns the unchanged account rather than an error.
   */
  removeServiceAccountGrant: ServiceAccount;
  /**
   * Revoke ALL of a service account's API keys at once — the credential kill
   * switch — returning the account with no active keys.
   *
   * The caller must have RevokeApiKey on the account's catalog name.
   * Like revokeApiKey, each key is made inert by zeroing its
   * `valid_for` interval (preserving the audit trail) rather than deleted;
   * already-revoked keys are skipped. A service account's user_id only ever
   * owns its own minted credentials, so this targets exactly those. An
   * account with no active keys is an idempotent no-op.
   */
  revokeAllApiKeys: ServiceAccount;
  /**
   * Revoke a service-account token, returning the owning account in its
   * post-revocation state.
   *
   * The caller must have RevokeApiKey on the owning service account's
   * catalog name. The account is resolved from the token id.
   *
   * Rather than deleting the row, we zero its `valid_for` interval, which
   * makes the token inert (it fails the exchange's expiry check and is
   * excluded from listings) while preserving the audit trail. Revocation is
   * idempotent: revoking an already-inert token is a no-op that still returns
   * the account. Only an id that maps to no service-account token errors.
   */
  revokeApiKey: ServiceAccount;
  /**
   * Revoke a refresh token owned by the authenticated user.
   *
   * Rather than deleting the row, we zero its `valid_for` interval, which
   * marks the token as expired/invalid while preserving the audit trail.
   * Already-zeroed (revoked) tokens are treated as not found.
   *
   * Service-account callers are rejected: their API keys are administered
   * via createApiKey and revokeApiKey.
   */
  revokeRefreshToken: Scalars['Boolean']['output'];
  sandboxCancel: Scalars['Boolean']['output'];
  /** Returns after flowctl is installed. */
  sandboxCreate: Sandbox;
  sandboxDelete: Scalars['Boolean']['output'];
  /** Returns once the command has started - read its output by polling `sandboxFileRead`. */
  sandboxExecute: Command;
  /**
   * Restore the sandbox to its baseline, discarding all changes, past
   * commands, and their output.
   */
  sandboxReset: Scalars['Boolean']['output'];
  setBillingContact: SetBillingContactPayload;
  setBillingPaymentMethod: BillingPaymentMethodPayload;
  /**
   * Set a secret to a pre-wrapped document.
   *
   * Wrapping and setting are separable steps: `document` is the output of
   * config-encryption's `/secret/encrypt?name=…` route, which the caller
   * invokes first.
   *
   * Requires `EditSecret` on a prefix covering `catalogName`. The document
   * must be an object whose `name` equals `catalogName`.
   *
   * Setting is idempotent on the document's value: re-applying a
   * document leaves `secretId` alone and reports `changed: false`. Any other
   * change mints a new `secretId`. A document whose embedded `sops.lastmodified`
   * predates the stored one is rejected rather than applied, guarding
   * against a stale re-apply.
   */
  setSecret: SetSecretResult;
  /**
   * Stage specifications in a draft the caller owns, replacing all staged
   * fields under each name. Omitted `expectPubId` and `detail` are cleared.
   * The batch is atomic; returns the distinct staged names in catalog-name order.
   * Catalog edit permissions are checked when publishing.
   */
  stageDraftSpecs: Array<Scalars['Name']['output']>;
  /**
   * Create a tenant for the authenticated user. Users with an existing direct
   * tenant-admin grant cannot provision another tenant.
   */
  tenantCreate: Scalars['Boolean']['output'];
  /**
   * Check storage health for a given catalog prefix and storage definition.
   *
   * This validates the inputs, verifies that the user has admin access to the catalog prefix,
   * and runs health checks to verify that data planes can access the storage buckets.
   *
   * Unlike create/update mutations, this does not modify any data and always returns
   * health check results (both successes and failures) rather than erroring on failures.
   */
  testConnectionHealth: ConnectionHealthTestResult;
  /**
   * Drop staged specifications from a draft the caller owns, and return the
   * names actually dropped, in catalog-name order. This un-stages a pending
   * change; it does not delete anything published. To stage a deletion of a
   * live specification, use `stageDraftSpecs` with null `model` and `catalogType`.
   */
  unstageDraftSpecs: Array<Scalars['Name']['output']>;
  /**
   * Creates or replaces the alert config at `catalogPrefixOrName`.
   *
   * `catalogPrefixOrName` is either a catalog prefix ending in `/`
   * (applies to all tasks under that prefix) or an exact catalog name
   * with no trailing slash (applies to that single task). Exact catalog
   * names must refer to a task that currently exists in `live_specs`;
   * prefixes have no such constraint.
   *
   * To clear all configured overrides while keeping the row, pass an empty
   * `{}` config.
   *
   * If `detail` is omitted or `null` on update, the existing `detail`
   * value is preserved.
   *
   * `billingThresholdExceeded` is accepted only on a tenant prefix, since
   * invoices are per tenant.
   */
  updateAlertConfig: UpdateAlertConfigResult;
  /**
   * Updates the alert subscription for the given prefix and email, returning
   * the updated subscription.
   */
  updateAlertSubscription: AlertSubscription;
  /**
   * Replaces the configuration of an existing private link by id. A changed
   * config resets the observed status to `pending` and re-triggers convergence:
   * the desired-edit trigger clears the observation columns and bumps the
   * link's internal generation, so a converge already in flight against the
   * previous configuration cannot later stamp this link with a stale status.
   * Requires `ModifyDataPlanePrivateNetworking` on the owning data plane.
   */
  updateDataPlanePrivateLink: PrivateLink;
  /**
   * Update an existing storage mapping for the given catalog prefix.
   *
   * This validates that the user has admin access to the catalog prefix,
   * runs health checks to verify that data planes can access the storage buckets,
   * and then updates the storage mapping in the database.
   *
   * Health checks for newly added stores or data planes must pass before the
   * storage mapping is updated. Health check failures for existing stores/data planes
   * are allowed (they were already validated when created).
   */
  updateStorageMapping: UpdateStorageMappingResult;
};


export type MutationRootAddDataPlanePrivateLinkArgs = {
  config: PrivateLinkConfigInput;
  dataPlaneName: Scalars['String']['input'];
  detail?: InputMaybe<Scalars['String']['input']>;
};


export type MutationRootAddServiceAccountGrantArgs = {
  capability: Capability;
  catalogName: Scalars['Name']['input'];
  prefix: Scalars['Prefix']['input'];
};


export type MutationRootCreateAlertSubscriptionArgs = {
  alertTypes?: InputMaybe<Array<AlertType>>;
  detail?: InputMaybe<Scalars['String']['input']>;
  email: Scalars['String']['input'];
  prefix: Scalars['Prefix']['input'];
};


export type MutationRootCreateApiKeyArgs = {
  catalogName: Scalars['Name']['input'];
  detail: Scalars['String']['input'];
  validFor: Scalars['String']['input'];
};


export type MutationRootCreateBillingSetupIntentArgs = {
  tenant: Scalars['String']['input'];
};


export type MutationRootCreateDiscoverArgs = {
  captureName: Scalars['Name']['input'];
  dataPlane?: InputMaybe<Scalars['String']['input']>;
  draftId: Scalars['Id']['input'];
};


export type MutationRootCreateDraftArgs = {
  detail?: InputMaybe<Scalars['String']['input']>;
};


export type MutationRootCreateInviteLinkArgs = {
  capability: Capability;
  catalogPrefix: Scalars['Prefix']['input'];
  detail?: InputMaybe<Scalars['String']['input']>;
  singleUse?: Scalars['Boolean']['input'];
};


export type MutationRootCreatePublicationArgs = {
  defaultDataPlane?: InputMaybe<Scalars['String']['input']>;
  detail?: InputMaybe<Scalars['String']['input']>;
  draftId: Scalars['Id']['input'];
  dryRun: Scalars['Boolean']['input'];
};


export type MutationRootCreateRefreshTokenArgs = {
  detail?: InputMaybe<Scalars['String']['input']>;
  multiUse?: Scalars['Boolean']['input'];
  validFor?: Scalars['String']['input'];
};


export type MutationRootCreateServiceAccountArgs = {
  catalogName: Scalars['Name']['input'];
  grants: Array<UserGrantInput>;
};


export type MutationRootCreateStorageMappingArgs = {
  catalogPrefix: Scalars['Prefix']['input'];
  detail?: InputMaybe<Scalars['String']['input']>;
  spec: Scalars['JSON']['input'];
};


export type MutationRootDeleteAlertSubscriptionArgs = {
  email: Scalars['String']['input'];
  prefix: Scalars['Prefix']['input'];
};


export type MutationRootDeleteBillingPaymentMethodArgs = {
  paymentMethodId: Scalars['String']['input'];
  tenant: Scalars['String']['input'];
};


export type MutationRootDeleteDraftArgs = {
  id: Scalars['Id']['input'];
};


export type MutationRootDeleteInviteLinkArgs = {
  token: Scalars['UUID']['input'];
};


export type MutationRootDeleteSecretArgs = {
  catalogName?: InputMaybe<Scalars['Name']['input']>;
  prefix?: InputMaybe<Scalars['Prefix']['input']>;
};


export type MutationRootLegalAcceptArgs = {
  tenant: Scalars['String']['input'];
  termsId: Scalars['Id']['input'];
};


export type MutationRootRedeemInviteLinkArgs = {
  token: Scalars['UUID']['input'];
};


export type MutationRootRemoveAllServiceAccountGrantsArgs = {
  catalogName: Scalars['Name']['input'];
};


export type MutationRootRemoveDataPlanePrivateLinkArgs = {
  id: Scalars['Id']['input'];
};


export type MutationRootRemoveServiceAccountGrantArgs = {
  catalogName: Scalars['Name']['input'];
  prefix: Scalars['Prefix']['input'];
};


export type MutationRootRevokeAllApiKeysArgs = {
  catalogName: Scalars['Name']['input'];
};


export type MutationRootRevokeApiKeyArgs = {
  id: Scalars['Id']['input'];
};


export type MutationRootRevokeRefreshTokenArgs = {
  id: Scalars['Id']['input'];
};


export type MutationRootSandboxCancelArgs = {
  catalogName: Scalars['Name']['input'];
  id: Scalars['Id']['input'];
};


export type MutationRootSandboxCreateArgs = {
  catalogName: Scalars['Name']['input'];
};


export type MutationRootSandboxDeleteArgs = {
  catalogName: Scalars['Name']['input'];
};


export type MutationRootSandboxExecuteArgs = {
  catalogName: Scalars['Name']['input'];
  command: Scalars['String']['input'];
  stdin?: InputMaybe<Scalars['String']['input']>;
};


export type MutationRootSandboxResetArgs = {
  catalogName: Scalars['Name']['input'];
};


export type MutationRootSetBillingContactArgs = {
  address: BillingAddressInput;
  emails: Array<Scalars['String']['input']>;
  name: Scalars['String']['input'];
  tenant: Scalars['String']['input'];
};


export type MutationRootSetBillingPaymentMethodArgs = {
  paymentMethodId: Scalars['String']['input'];
  tenant: Scalars['String']['input'];
};


export type MutationRootSetSecretArgs = {
  catalogName: Scalars['Name']['input'];
  document: Scalars['JSON']['input'];
};


export type MutationRootStageDraftSpecsArgs = {
  draftId: Scalars['Id']['input'];
  specs: Array<DraftSpecInput>;
};


export type MutationRootTenantCreateArgs = {
  dataPlane: Scalars['String']['input'];
  name: Scalars['String']['input'];
  submittingUserAgreesToTermsId: Scalars['Id']['input'];
  survey?: InputMaybe<Scalars['JSON']['input']>;
};


export type MutationRootTestConnectionHealthArgs = {
  catalogPrefix: Scalars['Prefix']['input'];
  spec: Scalars['JSON']['input'];
};


export type MutationRootUnstageDraftSpecsArgs = {
  catalogNames: Array<Scalars['Name']['input']>;
  draftId: Scalars['Id']['input'];
};


export type MutationRootUpdateAlertConfigArgs = {
  catalogPrefixOrName: Scalars['String']['input'];
  config: Scalars['JSON']['input'];
  detail?: InputMaybe<Scalars['String']['input']>;
};


export type MutationRootUpdateAlertSubscriptionArgs = {
  alertTypes?: InputMaybe<Array<AlertType>>;
  detail?: InputMaybe<Scalars['String']['input']>;
  email: Scalars['String']['input'];
  prefix: Scalars['Prefix']['input'];
};


export type MutationRootUpdateDataPlanePrivateLinkArgs = {
  config: PrivateLinkConfigInput;
  detail?: InputMaybe<Scalars['String']['input']>;
  id: Scalars['Id']['input'];
};


export type MutationRootUpdateStorageMappingArgs = {
  catalogPrefix: Scalars['Prefix']['input'];
  detail?: InputMaybe<Scalars['String']['input']>;
  spec: Scalars['JSON']['input'];
};

/** Information about pagination in a connection */
export type PageInfo = {
  __typename?: 'PageInfo';
  /** When paginating forwards, the cursor to continue. */
  endCursor?: Maybe<Scalars['String']['output']>;
  /** When paginating forwards, are there more items? */
  hasNextPage: Scalars['Boolean']['output'];
  /** When paginating backwards, are there more items? */
  hasPreviousPage: Scalars['Boolean']['output'];
  /** When paginating backwards, the cursor to continue. */
  startCursor?: Maybe<Scalars['String']['output']>;
};

export type PaymentMethod = {
  __typename?: 'PaymentMethod';
  billingDetails: PaymentMethodBillingDetails;
  card?: Maybe<CardPaymentMethodDetails>;
  id: Scalars['String']['output'];
  type: Scalars['String']['output'];
  usBankAccount?: Maybe<UsBankAccountPaymentMethodDetails>;
};

export type PaymentMethodBillingDetails = {
  __typename?: 'PaymentMethodBillingDetails';
  name?: Maybe<Scalars['String']['output']>;
};

export type PaymentProvider =
  | 'AWS_MARKETPLACE'
  | 'GCP_MARKETPLACE'
  | 'SNOWFLAKE_MARKETPLACE'
  | 'STRIPE';

/**
 * Information on the config updates performed by the controller.
 * This does not include any information on user-initiated config updates.
 */
export type PendingConfigUpdateStatus = {
  __typename?: 'PendingConfigUpdateStatus';
  /** The id of the build when the associated config update event was generated. */
  build: Scalars['Id']['output'];
  nextAttempt: Scalars['DateTime']['output'];
};

export type PrefixFilter = {
  /**
   * Match values exactly equal to any entry in this set. The set must hold
   * between 1 and 100 entries: an empty `in` is rejected during input
   * validation rather than silently matching nothing (or everything), and
   * the upper bound keeps this caller-controlled set from driving unbounded
   * work — every entry is narrowed against the caller's authorized prefixes
   * in memory and bound into a SQL `= ANY(...)` on each request.
   * `startsWith` and `in` are mutually exclusive: a resolver rejects a
   * filter that sets both, so a prefix scope is always either a subtree
   * (`startsWith`) or an exact set (`in`), never a mix.
   */
  in?: InputMaybe<Array<Scalars['String']['input']>>;
  /**
   * Match values that start with this prefix — a subtree match, e.g.
   * `acmeCo/` matches `acmeCo/`, `acmeCo/team/`, and so on.
   */
  startsWith?: InputMaybe<Scalars['String']['input']>;
};

/** A prefix to which the user is authorized. */
export type PrefixRef = {
  __typename?: 'PrefixRef';
  /**
   * Capability bundles whose bits the user holds at this prefix.
   * @deprecated Use `PrefixRef.capabilityBundles` instead.
   */
  capabilities: Array<CapabilityBundle>;
  /**
   * Capability bits the user holds at this prefix.
   * @deprecated Use `PrefixRef.capabilityBundles` instead.
   */
  capabilityBits: Array<CapabilityBit>;
  /** Capability bundles whose bits the user holds at this prefix. */
  capabilityBundles: Array<CapabilityBundle>;
  /** The prefix to which the user is authorized. */
  prefix: Scalars['Prefix']['output'];
  /**
   * The highest legacy tier whose capability bits the user holds at this
   * prefix.
   *
   * Exists solely so the dashboard's read/write/admin prefix-bucket
   * store keeps working until it migrates to `capabilityBundles`.
   * Once that migration lands, this field and its derivation can be
   * deleted.
   * @deprecated Use `PrefixRef.capabilityBundles` instead.
   */
  userCapability: Capability;
};

export type PrefixRefConnection = {
  __typename?: 'PrefixRefConnection';
  /** A list of edges. */
  edges: Array<PrefixRefEdge>;
  /** Information to aid in pagination. */
  pageInfo: PageInfo;
};

/** An edge in a connection. */
export type PrefixRefEdge = {
  __typename?: 'PrefixRefEdge';
  /** A cursor for use in pagination */
  cursor: Scalars['String']['output'];
  /** The item at the end of the edge */
  node: PrefixRef;
};

export type PrefixesBy = {
  /**
   * Returns only prefixes where the user holds the capability bits of
   * every listed bundle.
   */
  capabilityBundles?: Array<CapabilityBundle>;
  /**
   * Returns only prefixes where the user holds the capability bits of this
   * legacy tier.
   * @deprecated Use `PrefixesBy.capabilityBundles` instead.
   */
  minCapability?: Capability;
};

/**
 * Optional filter for the `prefixes` query. A filter only narrows the
 * prefixes the caller can reach.
 */
export type PrefixesFilter = {
  /** Filter on the returned prefix. */
  prefix?: InputMaybe<PrefixFilter>;
};

/** A price for the next `quantity` units of usage after the previous tiers. */
export type PricingTier = {
  __typename?: 'PricingTier';
  /** Units priced at this rate. Null for the final tier, which covers all further usage. */
  quantity?: Maybe<Scalars['Int']['output']>;
  /** Price per unit, in cents. */
  rateCents: Scalars['Int']['output'];
};

/** A configured private link and its controller-observed provisioning status. */
export type PrivateLink = {
  __typename?: 'PrivateLink';
  /**
   * The link configuration (AWS PrivateLink, Azure Private Link, or GCP PSC).
   * Its variant (`AWSPrivateLink`/`AzurePrivateLink`/`GCPPrivateServiceConnect`)
   * is the link's cloud provider.
   */
  config: PrivateLinkConfig;
  /** When this private link record was created. */
  createdAt: Scalars['DateTime']['output'];
  /** User-provided name for this private link. */
  detail?: Maybe<Scalars['String']['output']>;
  /**
   * Provider-specific provisioning details (DNS entries, IPs) once
   * provisioned; opaque JSON exported by the data-plane controller.
   */
  details?: Maybe<Scalars['JSON']['output']>;
  /** Failure detail when `status` is `failed`. */
  error?: Maybe<Scalars['String']['output']>;
  /** Stable identifier of this private link. */
  id: Scalars['Id']['output'];
  /** When the controller last observed this link's status. */
  observedAt?: Maybe<Scalars['DateTime']['output']>;
  /** Controller-observed provisioning status. */
  status: PrivateLinkProvisioningStatus;
};

/**
 * Private link configuration for a customer-owned data plane: AWS
 * PrivateLink, Azure Private Link, or GCP Private Service Connect.
 */
export type PrivateLinkConfig = AwsPrivateLink | AzurePrivateLink | GcpPrivateServiceConnect;

/**
 * Private link configuration for a customer-owned data plane: AWS
 * PrivateLink, Azure Private Link, or GCP Private Service Connect.
 */
export type PrivateLinkConfigInput = {
  aws?: InputMaybe<AwsPrivateLinkInput>;
  azure?: InputMaybe<AzurePrivateLinkInput>;
  gcp?: InputMaybe<GcpPrivateServiceConnectInput>;
};

/** Controller-observed provisioning status of a configured private link. */
export type PrivateLinkProvisioningStatus =
  /** Provisioning failed; see `error`. */
  | 'FAILED'
  /** Not yet provisioned for the current configuration. */
  | 'PENDING'
  /** Provisioned; `details` describes the endpoint. */
  | 'PROVISIONED';

/** Filter connectors by their protocol (capture or materialization). */
export type ProtocolFilter = {
  /** Match connectors that have at least one version with this protocol. */
  eq: ConnectorProto;
};

/** A public data plane, as visible to unauthenticated callers. */
export type PublicDataPlane = {
  __typename?: 'PublicDataPlane';
  /** Cloud provider where this data-plane is hosted. */
  cloudProvider: DataPlaneCloudProvider;
  /** Name of this data-plane under the catalog namespace. */
  name: Scalars['String']['output'];
  /**
   * Cloud region where this data-plane is hosted.
   * For example: "us-east-1" (AWS), "us-central1" (GCP), "eastus" (Azure).
   */
  region: Scalars['String']['output'];
  /** Tag (cluster) identifier within the region. */
  tag: Scalars['String']['output'];
};

export type PublicDataPlaneConnection = {
  __typename?: 'PublicDataPlaneConnection';
  /** A list of edges. */
  edges: Array<PublicDataPlaneEdge>;
  /** Information to aid in pagination. */
  pageInfo: PageInfo;
};

/** An edge in a connection. */
export type PublicDataPlaneEdge = {
  __typename?: 'PublicDataPlaneEdge';
  /** A cursor for use in pagination */
  cursor: Scalars['String']['output'];
  /** The item at the end of the edge */
  node: PublicDataPlane;
};

/** A user-initiated publication of a draft. */
export type Publication = {
  __typename?: 'Publication';
  draftId: Scalars['Id']['output'];
  /** Whether the publication builds and validates without committing. */
  dryRun: Scalars['Boolean']['output'];
  /**
   * Errors that caused the publication to fail, once `status.type` is no
   * longer `queued`.
   */
  errors: Array<Error>;
  id: Scalars['Id']['output'];
  /**
   * Publication logs in timestamp order. Pagination is best effort, and
   * logs may arrive after the publication completes. `first` controls
   * page size and cannot exceed 1000 log lines.
   */
  logs: LogLineConnection;
  /**
   * The ID that `lastPubId` takes on each live specification this
   * publication changes. Null unless `status.type` is `success`.
   */
  pubId?: Maybe<Scalars['Id']['output']>;
  /**
   * Outcome so far. `type` is `queued` until the publication has been
   * processed. `lockFailures` is non-empty only for `buildIdLockFailure`.
   */
  status: JobStatus;
};


/** A user-initiated publication of a draft. */
export type PublicationLogsArgs = {
  after?: InputMaybe<Scalars['String']['input']>;
  first?: InputMaybe<Scalars['Int']['input']>;
};

/** Summary of a publication that was attempted by a controller. */
export type PublicationInfo = {
  __typename?: 'PublicationInfo';
  /** Time at which the publication was completed */
  completed?: Maybe<Scalars['DateTime']['output']>;
  /**
   * A publication info may represent multiple publications of the same spec.
   * If the publications have similar outcomes, then multiple publications
   * can be condensed into a single entry in the history. If this is done,
   * then the `count` field will be greater than 1. This field is omitted if
   * the count is 1.
   */
  count: Scalars['Int']['output'];
  /** Time at which the publication was initiated */
  created?: Maybe<Scalars['DateTime']['output']>;
  /** A brief description of the reason for the publication */
  detail?: Maybe<Scalars['String']['output']>;
  /** Errors will be non-empty for publications that were not successful */
  errors: Array<Error>;
  /**
   * The id of the publication, which will match the `last_pub_id` of the
   * spec after a successful publication, at least until the next publication.
   */
  id: Scalars['Id']['output'];
  /**
   * A touch publication is a publication that does not modify the spec, but
   * only updates the `built_spec` and `last_build_id` fields. They are most
   * commonly performed in response to changes in the spec's dependencies.
   * Touch publications will never be combined with non-touch publications in
   * the history.
   */
  isTouch: Scalars['Boolean']['output'];
  /** The final result of the publication */
  result?: Maybe<JobStatus>;
};

/**
 * Information on the publications performed by the controller.
 * This does not include any information on user-initiated publications.
 */
export type PublicationStatus = {
  __typename?: 'PublicationStatus';
  /** A limited history of publications performed by this controller */
  history: Array<PublicationInfo>;
  /**
   * The publication id at which the controller has last notified dependent
   * specs. A publication of the controlled spec will cause the controller to
   * notify the controllers of all dependent specs. When it does so, it sets
   * `max_observed_pub_id` to the current `last_pub_id`, so that it can avoid
   * notifying dependent controllers unnecessarily.
   */
  maxObservedPubId: Scalars['Id']['output'];
  /**
   * If we are awaiting a cooldown before publishing this spec, this field will be set
   * to the time after which the publication will be retried.
   */
  nextAfter?: Maybe<Scalars['DateTime']['output']>;
  pendingRepublish?: Maybe<RepublishRequested>;
};

export type QueryRoot = {
  __typename?: 'QueryRoot';
  /**
   * Lists alert-config rows visible to the caller.
   *
   * Results are limited to readable prefixes and sorted by
   * `catalog_prefix_or_name`. `filter.catalogPrefixOrName` narrows further,
   * by subtree (`startsWith`) or an exact set (`in`) — not both. Passing a
   * full catalog name returns at most one exact-name row.
   */
  alertConfigs: AlertConfigEntryConnection;
  /** Returns a complete list of alert subscriptions. */
  alertSubscriptions: Array<AlertSubscription>;
  /** Returns all possible alert types with their user-facing metadata. */
  alertTypes: Array<AlertTypeInfo>;
  /**
   * Returns a list of alerts that are currently active for the given catalog
   * prefixes.
   */
  alerts: AlertConnection;
  /**
   * Returns stored reporting buckets for the given catalog names, at the
   * given grain, over the half-open window `[start, end)`.
   */
  catalogStats: CatalogStatsConnection;
  /**
   * Returns information about a single connector. At least one parameter
   * must be provided. If both are provided, the connector must match both
   * the image name and id in order to be returned.
   */
  connector?: Maybe<Connector>;
  /**
   * Resolve the spec for a full OCI image name (e.g.
   * "ghcr.io/estuary/source-postgres:v1"). If the requested tag is not
   * available, falls back to the default tag. Check the returned `imageTag`
   * field to see which tag was actually resolved.
   */
  connectorSpec?: Maybe<ConnectorSpec>;
  /** Returns a paginated list of connectors, optionally filtered by protocol. */
  connectors: ConnectorConnection;
  /**
   * Returns data planes accessible to the current user.
   *
   * Results are paginated and sorted by data_plane_name.
   * Only data planes where the user holds the capability bits of the
   * `Viewer` bundle are returned.
   *
   * `filter.closed.eq` restricts results to data planes whose `closed`
   * flag matches it; omitting it returns both open and closed planes.
   * `filter.public.eq` restricts results to public or private planes;
   * omitting it returns both.
   */
  dataPlanes: DataPlaneConnection;
  /** Returns a discover visible to the caller, or null. */
  discover?: Maybe<Discover>;
  draft?: Maybe<Draft>;
  /** The caller's own drafts, in stable ID order. */
  drafts: DraftConnection;
  /** Resolves the effective alert config at a single prefix or catalog name. */
  effectiveAlertConfig: EffectiveAlertConfig;
  /**
   * List invite links the caller manages.
   *
   * Returns invite links under all prefixes where the caller holds the
   * `ManageInviteLinks` capability bit, optionally narrowed by a prefix
   * filter — a subtree (`startsWith`) or an exact set (`in`), not both.
   */
  inviteLinks: InviteLinkConnection;
  /** Whether the tenant has accepted matching legal terms. Requires CatalogRead anywhere within the tenant. */
  legalCheck: Scalars['Boolean']['output'];
  /** Returns the latest legal terms of the given type. */
  legalTerms?: Maybe<LegalTerms>;
  /**
   * Returns a paginated list of live specs under the given prefix and
   * matching the given type.
   */
  liveSpecs: LiveSpecRefConnection;
  prefixes: PrefixRefConnection;
  /**
   * Returns all public data planes.
   *
   * This query requires no authentication. It exposes only the
   * `PublicDataPlane` fields that account-creation flows need to offer a
   * data-plane selection before the user has signed up.
   * Closed planes are always excluded: this query drives new selection,
   * which is exactly what closing a plane retires it from.
   *
   * Results are paginated and sorted by name.
   */
  publicDataPlanes: PublicDataPlaneConnection;
  /** Returns the publication if the caller initiated it, and null otherwise. */
  publication?: Maybe<Publication>;
  /** List refresh tokens owned by the authenticated user. */
  refreshTokens: RefreshTokenInfoConnection;
  sandbox?: Maybe<Sandbox>;
  sandboxFileRead: FileRead;
  sandboxes: Array<Sandbox>;
  /**
   * List secrets the caller may view, in catalog-name order.
   *
   * Requires `ViewSecret` on a prefix covering each returned name.
   */
  secrets: SecretConnection;
  serviceAccount?: Maybe<ServiceAccount>;
  serviceAccounts: ServiceAccountConnection;
  /**
   * Returns storage mappings accessible to the current user.
   *
   * Returns mappings under every prefix where the caller holds the
   * `CatalogRead` capability bit. The optional `filter` narrows those
   * authorized results.
   * Results are paginated and sorted by catalog_prefix.
   */
  storageMappings: StorageMappingConnection;
  tenant?: Maybe<Tenant>;
};


export type QueryRootAlertConfigsArgs = {
  after?: InputMaybe<Scalars['String']['input']>;
  filter?: InputMaybe<AlertConfigsFilter>;
  first?: InputMaybe<Scalars['Int']['input']>;
};


export type QueryRootAlertSubscriptionsArgs = {
  by: AlertSubscriptionsBy;
};


export type QueryRootAlertsArgs = {
  after?: InputMaybe<Scalars['String']['input']>;
  before?: InputMaybe<Scalars['String']['input']>;
  by: AlertsBy;
  first?: InputMaybe<Scalars['Int']['input']>;
  last?: InputMaybe<Scalars['Int']['input']>;
};


export type QueryRootCatalogStatsArgs = {
  by: CatalogStatsBy;
};


export type QueryRootConnectorArgs = {
  id?: InputMaybe<Scalars['Id']['input']>;
  imageName?: InputMaybe<Scalars['String']['input']>;
};


export type QueryRootConnectorSpecArgs = {
  fullImageName: Scalars['String']['input'];
};


export type QueryRootConnectorsArgs = {
  after?: InputMaybe<Scalars['String']['input']>;
  before?: InputMaybe<Scalars['String']['input']>;
  filter?: InputMaybe<ConnectorsFilter>;
  first?: InputMaybe<Scalars['Int']['input']>;
  last?: InputMaybe<Scalars['Int']['input']>;
};


export type QueryRootDataPlanesArgs = {
  after?: InputMaybe<Scalars['String']['input']>;
  before?: InputMaybe<Scalars['String']['input']>;
  filter?: InputMaybe<DataPlanesFilter>;
  first?: InputMaybe<Scalars['Int']['input']>;
  last?: InputMaybe<Scalars['Int']['input']>;
};


export type QueryRootDiscoverArgs = {
  id: Scalars['Id']['input'];
};


export type QueryRootDraftArgs = {
  id: Scalars['Id']['input'];
};


export type QueryRootDraftsArgs = {
  after?: InputMaybe<Scalars['String']['input']>;
  first?: InputMaybe<Scalars['Int']['input']>;
};


export type QueryRootEffectiveAlertConfigArgs = {
  catalogPrefixOrName: Scalars['String']['input'];
};


export type QueryRootInviteLinksArgs = {
  after?: InputMaybe<Scalars['String']['input']>;
  filter?: InputMaybe<InviteLinksFilter>;
  first?: InputMaybe<Scalars['Int']['input']>;
};


export type QueryRootLegalCheckArgs = {
  tenant: Scalars['String']['input'];
  type: LegalTermsType;
  version: LegalConsentVersion;
};


export type QueryRootLegalTermsArgs = {
  type: LegalTermsType;
};


export type QueryRootLiveSpecsArgs = {
  after?: InputMaybe<Scalars['String']['input']>;
  before?: InputMaybe<Scalars['String']['input']>;
  by: LiveSpecsBy;
  first?: InputMaybe<Scalars['Int']['input']>;
  last?: InputMaybe<Scalars['Int']['input']>;
};


export type QueryRootPrefixesArgs = {
  after?: InputMaybe<Scalars['String']['input']>;
  by?: InputMaybe<PrefixesBy>;
  filter?: InputMaybe<PrefixesFilter>;
  first?: InputMaybe<Scalars['Int']['input']>;
};


export type QueryRootPublicDataPlanesArgs = {
  after?: InputMaybe<Scalars['String']['input']>;
  before?: InputMaybe<Scalars['String']['input']>;
  first?: InputMaybe<Scalars['Int']['input']>;
  last?: InputMaybe<Scalars['Int']['input']>;
};


export type QueryRootPublicationArgs = {
  id: Scalars['Id']['input'];
};


export type QueryRootRefreshTokensArgs = {
  after?: InputMaybe<Scalars['String']['input']>;
  first?: InputMaybe<Scalars['Int']['input']>;
};


export type QueryRootSandboxArgs = {
  catalogName: Scalars['Name']['input'];
};


export type QueryRootSandboxFileReadArgs = {
  catalogName: Scalars['Name']['input'];
  limit?: InputMaybe<Scalars['Int']['input']>;
  offset?: Scalars['Int']['input'];
  path: Scalars['String']['input'];
};


export type QueryRootSecretsArgs = {
  after?: InputMaybe<Scalars['String']['input']>;
  filter?: InputMaybe<SecretsFilter>;
  first?: InputMaybe<Scalars['Int']['input']>;
};


export type QueryRootServiceAccountArgs = {
  catalogName: Scalars['Name']['input'];
};


export type QueryRootServiceAccountsArgs = {
  after?: InputMaybe<Scalars['String']['input']>;
  first?: InputMaybe<Scalars['Int']['input']>;
};


export type QueryRootStorageMappingsArgs = {
  after?: InputMaybe<Scalars['String']['input']>;
  before?: InputMaybe<Scalars['String']['input']>;
  by?: InputMaybe<StorageMappingsBy>;
  filter?: InputMaybe<StorageMappingsFilter>;
  first?: InputMaybe<Scalars['Int']['input']>;
  last?: InputMaybe<Scalars['Int']['input']>;
};


export type QueryRootTenantArgs = {
  name: Scalars['String']['input'];
};

/** Result of redeeming an invite link. */
export type RedeemInviteLinkResult = {
  __typename?: 'RedeemInviteLinkResult';
  /**
   * The legacy tier that was granted.
   * @deprecated Use `RedeemInviteLinkResult.capabilityBundles` instead.
   */
  capability: Capability;
  /** Capability bundles that were granted. */
  capabilityBundles: Array<CapabilityBundle>;
  /** The catalog prefix that was granted. */
  catalogPrefix: Scalars['Prefix']['output'];
};

export type RefreshTokenInfo = {
  __typename?: 'RefreshTokenInfo';
  createdAt: Scalars['DateTime']['output'];
  detail?: Maybe<Scalars['String']['output']>;
  /**
   * True once the token's validity window has elapsed
   * (now is past `updated_at + valid_for`).
   */
  expired: Scalars['Boolean']['output'];
  id: Scalars['Id']['output'];
  multiUse: Scalars['Boolean']['output'];
  updatedAt: Scalars['DateTime']['output'];
  uses: Scalars['Int']['output'];
};

export type RefreshTokenInfoConnection = {
  __typename?: 'RefreshTokenInfoConnection';
  /** A list of edges. */
  edges: Array<RefreshTokenInfoEdge>;
  /** Information to aid in pagination. */
  pageInfo: PageInfo;
};

/** An edge in a connection. */
export type RefreshTokenInfoEdge = {
  __typename?: 'RefreshTokenInfoEdge';
  /** A cursor for use in pagination */
  cursor: Scalars['String']['output'];
  /** The item at the end of the edge */
  node: RefreshTokenInfo;
};

export type RefreshTokenResult = {
  __typename?: 'RefreshTokenResult';
  id: Scalars['Id']['output'];
  secret: Scalars['Sensitive']['output'];
};

export type RepublishRequested = {
  __typename?: 'RepublishRequested';
  /**
   * The `last_build_id` of the live spec as of when the `Republish` message
   * is received. If the live spec is observed with a `last_build_id` that is
   * greater than this, then the republication will be considered successful
   * and complete.
   */
  lastBuildId: Scalars['Id']['output'];
  /** The `reason` from the `Republish` message */
  reason: Scalars['String']['output'];
  /** Informational only, timestamp of when the controller observed the `Republish` request. */
  receivedAt: Scalars['DateTime']['output'];
};

/** A persistent Linux VM that runs the user's shell commands. */
export type Sandbox = {
  __typename?: 'Sandbox';
  catalogName: Scalars['Name']['output'];
  /** A command started in this sandbox, or null if it does not exist. */
  command?: Maybe<Command>;
  /** Commands started in this sandbox */
  commands?: Maybe<Array<Command>>;
  createdAt: Scalars['DateTime']['output'];
  /** False until a new sandbox reaches its baseline state (flowctl installed). */
  ready: Scalars['Boolean']['output'];
};


/** A persistent Linux VM that runs the user's shell commands. */
export type SandboxCommandArgs = {
  id: Scalars['Id']['input'];
};

/**
 * A secret, as named in a task's `secrets` stanza.
 *
 * This is the *reference* to a secret, never its decrypted content.
 * Listing a secret therefore requires `ViewSecret`, while decrypting
 * one requires `DecryptSecret`.
 */
export type Secret = {
  __typename?: 'Secret';
  catalogName: Scalars['Name']['output'];
  /**
   * Lifecycle identity of the secret's current document. Every change to the
   * document mints a new `secretId`, and ids are time-ordered, so comparing
   * two observations of a secret also tells you which is newer.
   */
  secretId: Scalars['Id']['output'];
};

export type SecretConnection = {
  __typename?: 'SecretConnection';
  /** A list of edges. */
  edges: Array<SecretEdge>;
  /** Information to aid in pagination. */
  pageInfo: PageInfo;
};

/** An edge in a connection. */
export type SecretEdge = {
  __typename?: 'SecretEdge';
  /** A cursor for use in pagination */
  cursor: Scalars['String']['output'];
  /** The item at the end of the edge */
  node: Secret;
};

/**
 * Optional filter for the `secrets` query. When omitted, every secret the
 * caller may view is returned. A filter only narrows those results.
 */
export type SecretsFilter = {
  /** Filter on the secret's catalog name. */
  catalogName?: InputMaybe<PrefixFilter>;
};

export type SelfServePhase =
  /** Before the trial starts, or when there is no trial. */
  | 'FREE'
  /** After the trial ends. */
  | 'PAID'
  /** During the trial. */
  | 'TRIAL';

export type SelfServePlan = {
  __typename?: 'SelfServePlan';
  collectionMethod: CollectionMethod;
  /** Data processing prices, per GB. */
  dataTiers: Array<PricingTier>;
  phase: SelfServePhase;
  trial?: Maybe<TrialPeriod>;
  /** Task usage prices, per task hour. */
  usageTiers: Array<PricingTier>;
};

export type ServiceAccount = {
  __typename?: 'ServiceAccount';
  apiKeys: Array<ServiceAccountApiKey>;
  catalogName: Scalars['Name']['output'];
  createdAt: Scalars['DateTime']['output'];
  /**
   * Email of the user who created the account. Null if that user has no
   * email on file.
   */
  createdByEmail?: Maybe<Scalars['String']['output']>;
  grants: Array<UserGrant>;
  lastUsedAt?: Maybe<Scalars['DateTime']['output']>;
};

/**
 * A service-account credential: a multi-use refresh token owned by the account
 * and minted by an administrator. The secret itself is returned only once at
 * creation (see [`CreateApiKeyResult`]).
 */
export type ServiceAccountApiKey = {
  __typename?: 'ServiceAccountApiKey';
  createdAt: Scalars['DateTime']['output'];
  /**
   * Email of the user who minted the token. Null if that user has no email
   * on file.
   */
  createdByEmail?: Maybe<Scalars['String']['output']>;
  detail?: Maybe<Scalars['String']['output']>;
  expiresAt: Scalars['DateTime']['output'];
  id: Scalars['Id']['output'];
  lastUsedAt?: Maybe<Scalars['DateTime']['output']>;
};

export type ServiceAccountConnection = {
  __typename?: 'ServiceAccountConnection';
  /** A list of edges. */
  edges: Array<ServiceAccountEdge>;
  /** Information to aid in pagination. */
  pageInfo: PageInfo;
};

/** An edge in a connection. */
export type ServiceAccountEdge = {
  __typename?: 'ServiceAccountEdge';
  /** A cursor for use in pagination */
  cursor: Scalars['String']['output'];
  /** The item at the end of the edge */
  node: ServiceAccount;
};

export type SetBillingContactPayload = {
  __typename?: 'SetBillingContactPayload';
  contact: BillingContact;
};

/** Outcome of `setSecret`. */
export type SetSecretResult = {
  __typename?: 'SetSecretResult';
  /**
   * Whether the document changed. False when the provided document was
   * structurally identical to the stored one, in which case `secret.secretId`
   * is the id the secret already had.
   */
  changed: Scalars['Boolean']['output'];
  /** The secret in its post-set state. */
  secret: Secret;
};

/** The shape of a connector status, which matches that of an ops::Log. */
export type ShardFailure = {
  __typename?: 'ShardFailure';
  /**
   * Arbitrary JSON that can be used to communicate additional details. The
   * specific fields and their meanings are up to the connector, except for
   * the flow `/events` fields: `eventType`, `eventTarget`, and `error`, which
   * are restricted to string values.
   */
  fields: Scalars['JSONObject']['output'];
  /** The message is meant to be presented to users, and may use Markdown formatting. */
  message: Scalars['String']['output'];
  /** The specific shard that failed */
  shard: ShardRef;
  /** The time at which the failure occurred */
  ts: Scalars['DateTime']['output'];
};

/**
 * Identifies the specific task shard that is the source of an event. This
 * matches the shape of the `shard` field in an `ops.Log` message.
 */
export type ShardRef = {
  __typename?: 'ShardRef';
  /**
   * The id of the build that the shard was running when the event was
   * generated. This can be compared against the `last_build_id` of the live
   * spec to determine whether the event happened with the most rececnt
   * version of the published spec (it did if the `last_build_id` is the
   * same).
   */
  build: Scalars['Id']['output'];
  /**
   * The key range of the task as a hex string. Together with rClockBegin, this
   * uniquely identifies a specific task shard.
   */
  keyBegin: Scalars['String']['output'];
  /** The name of the task */
  name: Scalars['String']['output'];
  /**
   * The rClock range of the task as a hex string. Together with keyBegin, this
   * uniquely identifies a specific task shard.
   */
  rClockBegin: Scalars['String']['output'];
};

export type ShardStatusCheck = {
  __typename?: 'ShardStatusCheck';
  /** The number of checks that have returned ths status */
  count: Scalars['Int']['output'];
  /** The time of the first status check that returned this status */
  firstTs: Scalars['DateTime']['output'];
  /** The time of the most recent status check */
  lastTs: Scalars['DateTime']['output'];
  /** The observed status */
  status: ShardsStatus;
};

/** Represents a high level status aggregate of all the shards for a given task. */
export type ShardsStatus =
  /** Any task shard is `Failed` */
  | 'FAILED'
  /** All task shards have a `Primary` member. */
  | 'OK'
  /**
   * Any task shards are in `Pending` or `Backfill`, and none are `Failed`.
   * Or no task shards yet exist.
   */
  | 'PENDING';

/** Status information about the `sourceCapture` */
export type SourceCaptureStatus = {
  __typename?: 'SourceCaptureStatus';
  /**
   * If `up_to_date` is `false`, then this will contain the set of
   * `sourceCapture` collections that need to be added. This is provided
   * simply to aid in debugging in case the publication to add the bindings
   * fails.
   */
  addBindings: Array<Scalars['Collection']['output']>;
  /**
   * Whether the materialization bindings are up-to-date with respect to
   * the `sourceCapture` bindings. In normal operation, this should always
   * be `true`. Otherwise, there will be a controller `error` and the
   * publication status will contain details of why the update failed.
   */
  upToDate: Scalars['Boolean']['output'];
};

export type SpecPublicationHistoryItem = {
  __typename?: 'SpecPublicationHistoryItem';
  /**
   * Type of the published catalog specification, if recorded.
   * This may be null for a deletion.
   */
  catalogType?: Maybe<CatalogType>;
  /**
   * Description of the publication, including any automated model updates
   * performed as part of the publication
   */
  detail?: Maybe<Scalars['String']['output']>;
  /** Catalog specification published by this publication, or null for a deletion. */
  model?: Maybe<Scalars['JSON']['output']>;
  /** The id of the publication */
  publicationId: Scalars['Id']['output'];
  /** Timestamp of the publication */
  publishedAt: Scalars['DateTime']['output'];
  /** The URL of an avatar image for the user who created the publication, if known */
  userAvatarUrl?: Maybe<Scalars['String']['output']>;
  /** The email of the user who created the publication, if known */
  userEmail?: Maybe<Scalars['String']['output']>;
  /** The full name of the user who created the publication, if known */
  userFullName?: Maybe<Scalars['String']['output']>;
  /** The id of the user who created the publication */
  userId: Scalars['UUID']['output'];
};

export type SpecPublicationHistoryItemConnection = {
  __typename?: 'SpecPublicationHistoryItemConnection';
  /** A list of edges. */
  edges: Array<SpecPublicationHistoryItemEdge>;
  /** Information to aid in pagination. */
  pageInfo: PageInfo;
};

/** An edge in a connection. */
export type SpecPublicationHistoryItemEdge = {
  __typename?: 'SpecPublicationHistoryItemEdge';
  /** A cursor for use in pagination */
  cursor: Scalars['String']['output'];
  /** The item at the end of the edge */
  node: SpecPublicationHistoryItem;
};

/**
 * A machine-readable summary of the status
 *
 * This summary is derived from multiple different sources of information about
 * a catalog item, and it attempts to coalesce all that information into a
 * single, simple characterization. The term "status" can mean different
 * things, but here we're primarily concerned with answering the question: "do
 * we see any problems that might be affecting the correct operation of the
 * task".
 */
export type StatusSummaryType =
  /** There's some sort of error with this catalog spec. */
  | 'ERROR'
  /** Things seem ...not bad */
  | 'OK'
  /**
   * The task is currently disabled. Only pertains to captures, derivations,
   * and materializations.
   */
  | 'TASK_DISABLED'
  /**
   * Something isn't fully working. The condition may be transient or may
   * require action from the user.
   */
  | 'WARNING';

/** The highest-level status of a publication. */
export type StatusType =
  /**
   * There was a failure to build or validate the drafted specs. This could
   * be due to a mistake in the drafted specs, or due to a failure to
   * validate the proposed changes with an external system connected to one
   * of the connected captures or materializations.
   */
  | 'buildFailed'
  /**
   * Optimistic locking failure for one or more specs in the publication. This case should
   * typically be retried by the publisher.
   */
  | 'buildIdLockFailure'
  /** The publication used the deprecated background flag, which is no longer supported. */
  | 'deprecatedBackground'
  /**
   * Returned when there are no draft specs (after pruning unbound
   * collections). There will not be any `draft_errors` in this case, because
   * there's no `catalog_name` to associate with an error. And it may not be
   * desirable to treat this as an error, depending on the scenario.
   */
  | 'emptyDraft'
  /**
   * One or more expected `last_pub_id`s did not match the actual `last_pub_id`, indicating that specs
   * have been changed since the draft was created.
   */
  | 'expectPubIdMismatch'
  /**
   * Something went wrong with the publication process. These errors can
   * typically be retried by the client.
   */
  | 'publishFailed'
  /** The publication has not yet been completed. */
  | 'queued'
  /**
   * The publication was successful. All drafted specs are now committed as
   * the live specs. Note that activation of the published specs in the data
   * plane happens asynchronously, after the publication is committed.
   * Therefore, it may take some time for the published changes to be
   * reflected in running tasks.
   */
  | 'success'
  /** Publication failed due to the failure of one or more tests. */
  | 'testFailed';

/** Result of testing storage health for a single data plane and store. */
export type StorageHealthItem = {
  __typename?: 'StorageHealthItem';
  /** Name of the data plane that was checked. */
  dataPlaneName: Scalars['String']['output'];
  /** Error message if the health check failed, or null if it passed. */
  error?: Maybe<Scalars['String']['output']>;
  /** The fragment store that was checked. */
  fragmentStore: Scalars['JSON']['output'];
};

/** A storage mapping that defines where collection data is stored. */
export type StorageMapping = {
  __typename?: 'StorageMapping';
  /** The catalog prefix this storage mapping applies to. */
  catalogPrefix: Scalars['Prefix']['output'];
  /** Data planes which may be used by tasks or collections under this mapping. */
  dataPlanes: Array<DataPlane>;
  /** Optional description of this storage mapping. */
  detail?: Maybe<Scalars['String']['output']>;
  /**
   * Stores for journal fragments under this mapping. The first receives new
   * writes; later stores remain available for historical reads.
   */
  fragmentStores: Array<FragmentStore>;
  /**
   * The storage definition containing stores and data plane assignments.
   * @deprecated Deprecated in favor of `dataPlanes` and `fragmentStores` fields.
   */
  spec: Scalars['JSON']['output'];
  /**
   * The highest legacy tier whose capability bits the current user holds
   * at this storage mapping's prefix.
   * @deprecated Use `PrefixRef.capabilityBundles` instead.
   */
  userCapability: Capability;
};

export type StorageMappingConnection = {
  __typename?: 'StorageMappingConnection';
  /** A list of edges. */
  edges: Array<StorageMappingEdge>;
  /** Information to aid in pagination. */
  pageInfo: PageInfo;
};

/** An edge in a connection. */
export type StorageMappingEdge = {
  __typename?: 'StorageMappingEdge';
  /** A cursor for use in pagination */
  cursor: Scalars['String']['output'];
  /** The item at the end of the edge */
  node: StorageMapping;
};

/** Input type for querying storage mappings. */
export type StorageMappingsBy = {
  /**
   * Fetch storage mappings by exact catalog prefixes.
   * Exactly one of `exactPrefixes` or `underPrefix` must be provided.
   */
  exactPrefixes?: InputMaybe<Array<Scalars['Prefix']['input']>>;
  /**
   * Fetch all storage mappings under this prefix pattern.
   * For example, "acmeCo/" returns mappings for "acmeCo/", "acmeCo/team-a/", etc.
   * Exactly one of `exactPrefixes` or `underPrefix` must be provided.
   */
  underPrefix?: InputMaybe<Scalars['Prefix']['input']>;
};

/**
 * Composable filter for the `storageMappings` query. Every field is optional
 * and only narrows the result set; the caller's catalog-read scope is enforced
 * independently, so a filter can never widen what a caller may see.
 */
export type StorageMappingsFilter = {
  /**
   * Narrow by catalog prefix. `startsWith` matches a whole subtree —
   * mappings for `acmeCo/`, `acmeCo/team-a/`, etc. — like the deprecated
   * `by: { underPrefix }`. `in` matches an exact set of prefixes, like
   * `by: { exactPrefixes }`. The two are alternative query modes and are
   * mutually exclusive. Either way, results compose with (never widen past)
   * the caller's authorized read prefixes.
   */
  catalogPrefix?: InputMaybe<PrefixFilter>;
};

export type StringFilter = {
  eq?: InputMaybe<Scalars['String']['input']>;
};

export type Tenant = {
  __typename?: 'Tenant';
  billing: TenantBilling;
  name: Scalars['String']['output'];
  sensitive: Scalars['Boolean']['output'];
};

export type TenantBilling = {
  __typename?: 'TenantBilling';
  contact: BillingContact;
  invoices: InvoiceConnection;
  /**
   * Null, with an error, when the month's usage can't be read, so that the
   * tenant's other billing fields still resolve.
   */
  monthToDate?: Maybe<BillingMonthToDate>;
  paymentMethods: Array<PaymentMethod>;
  plan: BillingPlan;
  primaryPaymentMethod?: Maybe<PaymentMethod>;
};


export type TenantBillingInvoicesArgs = {
  after?: InputMaybe<Scalars['String']['input']>;
  before?: InputMaybe<Scalars['String']['input']>;
  filter?: InputMaybe<InvoiceFilter>;
  first?: InputMaybe<Scalars['Int']['input']>;
  last?: InputMaybe<Scalars['Int']['input']>;
};

export type TrialPeriod = {
  __typename?: 'TrialPeriod';
  /** Exclusive end of the trial. */
  end: Scalars['NaiveDate']['output'];
  start: Scalars['NaiveDate']['output'];
};

/** Result of the `updateAlertConfig` mutation. */
export type UpdateAlertConfigResult = {
  __typename?: 'UpdateAlertConfigResult';
  catalogPrefixOrName: Scalars['String']['output'];
  created: Scalars['Boolean']['output'];
  id: Scalars['Id']['output'];
};

/** Result of updating a storage mapping. */
export type UpdateStorageMappingResult = {
  __typename?: 'UpdateStorageMappingResult';
  /**
   * The catalog prefix for which the storage mapping was updated.
   * @deprecated Use storageMapping.catalogPrefix instead.
   */
  catalogPrefix: Scalars['Prefix']['output'];
  /** Whether a republish is required because the primary storage bucket changed. */
  republish: Scalars['Boolean']['output'];
  /** The updated storage mapping. */
  storageMapping: StorageMapping;
};

export type UsBankAccountPaymentMethodDetails = {
  __typename?: 'UsBankAccountPaymentMethodDetails';
  accountHolderType?: Maybe<Scalars['String']['output']>;
  bankName?: Maybe<Scalars['String']['output']>;
  last4?: Maybe<Scalars['String']['output']>;
};

/**
 * A user_grant held by a service account: the prefix it may act on and the
 * capability bundles it holds there. An account's access is the union of its
 * grants, which may span multiple prefixes independent of its catalog_name
 * anchor.
 */
export type UserGrant = {
  __typename?: 'UserGrant';
  /**
   * The legacy tier of the grant. It omits the grant's other bundles.
   * @deprecated Use `UserGrant.capabilityBundles` instead.
   */
  capability: Capability;
  /**
   * Capability bundles the grant conveys: the equivalent bundle of its
   * legacy tier, and its other bundles.
   */
  capabilityBundles: Array<CapabilityBundle>;
  createdAt: Scalars['DateTime']['output'];
  detail?: Maybe<Scalars['String']['output']>;
  prefix: Scalars['Prefix']['output'];
  updatedAt: Scalars['DateTime']['output'];
};

/** A user_grant to seed a service account with at creation time. */
export type UserGrantInput = {
  capability: Capability;
  prefix: Scalars['Prefix']['input'];
};

export type AlertConfigsQueryVariables = Exact<{
  filter?: InputMaybe<AlertConfigsFilter>;
  after?: InputMaybe<Scalars['String']['input']>;
  first?: InputMaybe<Scalars['Int']['input']>;
}>;


export type AlertConfigsQuery = { __typename?: 'QueryRoot', alertConfigs: { __typename?: 'AlertConfigEntryConnection', edges: Array<{ __typename?: 'AlertConfigEntryEdge', node: { __typename?: 'AlertConfigEntry', catalogPrefixOrName: string, config: any, createdAt: string, detail?: string | null, id: string, lastModifiedBy?: string | null, updatedAt: string, effective: { __typename?: 'EffectiveAlertConfig', config: any, provenance: Array<{ __typename?: 'FieldProvenance', source?: string | null }> } } }>, pageInfo: { __typename?: 'PageInfo', endCursor?: string | null, hasNextPage: boolean } } };

export type UpdateAlertConfigMutationMutationVariables = Exact<{
  catalogPrefixOrName: Scalars['String']['input'];
  config: Scalars['JSON']['input'];
  detail?: InputMaybe<Scalars['String']['input']>;
}>;


export type UpdateAlertConfigMutationMutation = { __typename?: 'MutationRoot', updateAlertConfig: { __typename?: 'UpdateAlertConfigResult', catalogPrefixOrName: string } };

export type CreateAlertSubscriptionMutationMutationVariables = Exact<{
  prefix: Scalars['Prefix']['input'];
  email: Scalars['String']['input'];
  alertTypes?: InputMaybe<Array<AlertType> | AlertType>;
  detail?: InputMaybe<Scalars['String']['input']>;
}>;


export type CreateAlertSubscriptionMutationMutation = { __typename?: 'MutationRoot', createAlertSubscription: { __typename?: 'AlertSubscription', catalogPrefix: string, email?: string | null } };

export type DeleteAlertSubscriptionMutationMutationVariables = Exact<{
  prefix: Scalars['Prefix']['input'];
  email: Scalars['String']['input'];
}>;


export type DeleteAlertSubscriptionMutationMutation = { __typename?: 'MutationRoot', deleteAlertSubscription: { __typename?: 'AlertSubscription', catalogPrefix: string, email?: string | null } };

export type AlertSubscriptionsQueryVariables = Exact<{
  prefix: Scalars['Prefix']['input'];
}>;


export type AlertSubscriptionsQuery = { __typename?: 'QueryRoot', alertSubscriptions: Array<{ __typename?: 'AlertSubscription', alertTypes: Array<AlertType>, catalogPrefix: string, email?: string | null }> };

export type UpdateAlertSubscriptionMutationMutationVariables = Exact<{
  prefix: Scalars['Prefix']['input'];
  email: Scalars['String']['input'];
  alertTypes?: InputMaybe<Array<AlertType> | AlertType>;
  detail?: InputMaybe<Scalars['String']['input']>;
}>;


export type UpdateAlertSubscriptionMutationMutation = { __typename?: 'MutationRoot', updateAlertSubscription: { __typename?: 'AlertSubscription', catalogPrefix: string, email?: string | null } };

export type AlertTypeQueryVariables = Exact<{ [key: string]: never; }>;


export type AlertTypeQuery = { __typename?: 'QueryRoot', alertTypes: Array<{ __typename?: 'AlertTypeInfo', alertType: AlertType, description: string, displayName: string, isDefault: boolean, isSystem: boolean }> };

export type EffectiveAlertConfigQueryVariables = Exact<{
  catalogPrefixOrName: Scalars['String']['input'];
}>;


export type EffectiveAlertConfigQuery = { __typename?: 'QueryRoot', effectiveAlertConfig: { __typename?: 'EffectiveAlertConfig', config: any } };

export type TenantBillingPlanQueryVariables = Exact<{
  tenant: Scalars['String']['input'];
}>;


export type TenantBillingPlanQuery = { __typename?: 'QueryRoot', tenant?: { __typename?: 'Tenant', billing: { __typename?: 'TenantBilling', plan:
        | { __typename: 'ContractPlan', collectionMethod: CollectionMethod, paymentProvider: PaymentProvider, dataTiers: Array<{ __typename?: 'PricingTier', rateCents: number, quantity?: number | null }>, usageTiers: Array<{ __typename?: 'PricingTier', rateCents: number, quantity?: number | null }> }
        | { __typename: 'InternalPlan' }
        | { __typename: 'SelfServePlan', phase: SelfServePhase, collectionMethod: CollectionMethod, trial?: { __typename?: 'TrialPeriod', start: string, end: string } | null, dataTiers: Array<{ __typename?: 'PricingTier', rateCents: number, quantity?: number | null }>, usageTiers: Array<{ __typename?: 'PricingTier', rateCents: number, quantity?: number | null }> }
       } } | null };

export type TenantBillingMonthToDateQueryVariables = Exact<{
  tenant: Scalars['String']['input'];
}>;


export type TenantBillingMonthToDateQuery = { __typename?: 'QueryRoot', tenant?: { __typename?: 'Tenant', billing: { __typename?: 'TenantBilling', monthToDate?: { __typename?: 'BillingMonthToDate', chargesCents: number, projectedSubtotalCents: number, days: Array<{ __typename?: 'BillingDayCharges', date: string, chargesCents: number, projected: boolean }> } | null } } | null };

export type TenantBillingInvoicesQueryVariables = Exact<{
  tenant: Scalars['String']['input'];
  filter?: InputMaybe<InvoiceFilter>;
  first?: InputMaybe<Scalars['Int']['input']>;
  after?: InputMaybe<Scalars['String']['input']>;
  withStripe: Scalars['Boolean']['input'];
}>;


export type TenantBillingInvoicesQuery = { __typename?: 'QueryRoot', tenant?: { __typename?: 'Tenant', billing: { __typename?: 'TenantBilling', invoices: { __typename?: 'InvoiceConnection', edges: Array<{ __typename?: 'InvoiceEdge', node: { __typename?: 'Invoice', dateStart: string, dateEnd: string, invoiceType: InvoiceType, subtotal: number, lineItems: any, extra: any, status?: string | null, invoicePdf?: string | null, hostedInvoiceUrl?: string | null } }>, pageInfo: { __typename?: 'PageInfo', hasNextPage: boolean, endCursor?: string | null } } } } | null };

export type BillingPaymentMethodFieldsFragment = { __typename?: 'PaymentMethod', id: string, type: string, billingDetails: { __typename?: 'PaymentMethodBillingDetails', name?: string | null }, card?: { __typename?: 'CardPaymentMethodDetails', brand?: string | null, last4?: string | null, expMonth: number, expYear: number } | null, usBankAccount?: { __typename?: 'UsBankAccountPaymentMethodDetails', bankName?: string | null, last4?: string | null } | null };

export type TenantBillingPaymentMethodsQueryVariables = Exact<{
  tenant: Scalars['String']['input'];
}>;


export type TenantBillingPaymentMethodsQuery = { __typename?: 'QueryRoot', tenant?: { __typename?: 'Tenant', billing: { __typename?: 'TenantBilling', primaryPaymentMethod?: { __typename?: 'PaymentMethod', id: string } | null, paymentMethods: Array<{ __typename?: 'PaymentMethod', id: string, type: string, billingDetails: { __typename?: 'PaymentMethodBillingDetails', name?: string | null }, card?: { __typename?: 'CardPaymentMethodDetails', brand?: string | null, last4?: string | null, expMonth: number, expYear: number } | null, usBankAccount?: { __typename?: 'UsBankAccountPaymentMethodDetails', bankName?: string | null, last4?: string | null } | null }> } } | null };

export type CreateBillingSetupIntentMutationVariables = Exact<{
  tenant: Scalars['String']['input'];
}>;


export type CreateBillingSetupIntentMutation = { __typename?: 'MutationRoot', createBillingSetupIntent: { __typename?: 'CreateBillingSetupIntentPayload', clientSecret: any } };

export type SetBillingPaymentMethodMutationVariables = Exact<{
  tenant: Scalars['String']['input'];
  paymentMethodId: Scalars['String']['input'];
}>;


export type SetBillingPaymentMethodMutation = { __typename?: 'MutationRoot', setBillingPaymentMethod: { __typename?: 'BillingPaymentMethodPayload', primaryPaymentMethod?: { __typename?: 'PaymentMethod', id: string } | null, paymentMethods: Array<{ __typename?: 'PaymentMethod', id: string, type: string, billingDetails: { __typename?: 'PaymentMethodBillingDetails', name?: string | null }, card?: { __typename?: 'CardPaymentMethodDetails', brand?: string | null, last4?: string | null, expMonth: number, expYear: number } | null, usBankAccount?: { __typename?: 'UsBankAccountPaymentMethodDetails', bankName?: string | null, last4?: string | null } | null }> } };

export type DeleteBillingPaymentMethodMutationVariables = Exact<{
  tenant: Scalars['String']['input'];
  paymentMethodId: Scalars['String']['input'];
}>;


export type DeleteBillingPaymentMethodMutation = { __typename?: 'MutationRoot', deleteBillingPaymentMethod: { __typename?: 'BillingPaymentMethodPayload', primaryPaymentMethod?: { __typename?: 'PaymentMethod', id: string } | null, paymentMethods: Array<{ __typename?: 'PaymentMethod', id: string, type: string, billingDetails: { __typename?: 'PaymentMethodBillingDetails', name?: string | null }, card?: { __typename?: 'CardPaymentMethodDetails', brand?: string | null, last4?: string | null, expMonth: number, expYear: number } | null, usBankAccount?: { __typename?: 'UsBankAccountPaymentMethodDetails', bankName?: string | null, last4?: string | null } | null }> } };

export type BillingContactFieldsFragment = { __typename?: 'BillingContact', name?: string | null, emails: Array<string>, address?: { __typename?: 'BillingAddress', line1?: string | null, line2?: string | null, city?: string | null, state?: string | null, postalCode?: string | null, country?: string | null } | null };

export type TenantBillingContactQueryVariables = Exact<{
  tenant: Scalars['String']['input'];
}>;


export type TenantBillingContactQuery = { __typename?: 'QueryRoot', tenant?: { __typename?: 'Tenant', billing: { __typename?: 'TenantBilling', contact: { __typename?: 'BillingContact', name?: string | null, emails: Array<string>, address?: { __typename?: 'BillingAddress', line1?: string | null, line2?: string | null, city?: string | null, state?: string | null, postalCode?: string | null, country?: string | null } | null } } } | null };

export type SetBillingContactMutationVariables = Exact<{
  tenant: Scalars['String']['input'];
  name: Scalars['String']['input'];
  emails: Array<Scalars['String']['input']> | Scalars['String']['input'];
  address: BillingAddressInput;
}>;


export type SetBillingContactMutation = { __typename?: 'MutationRoot', setBillingContact: { __typename?: 'SetBillingContactPayload', contact: { __typename?: 'BillingContact', name?: string | null, emails: Array<string>, address?: { __typename?: 'BillingAddress', line1?: string | null, line2?: string | null, city?: string | null, state?: string | null, postalCode?: string | null, country?: string | null } | null } } };

export type BillingAlertConfigQueryVariables = Exact<{
  tenant: Scalars['String']['input'];
}>;


export type BillingAlertConfigQuery = { __typename?: 'QueryRoot', alertConfigs: { __typename?: 'AlertConfigEntryConnection', edges: Array<{ __typename?: 'AlertConfigEntryEdge', node: { __typename?: 'AlertConfigEntry', id: string, config: any } }> } };

export type BillingAlertActiveQueryVariables = Exact<{
  name: Scalars['String']['input'];
}>;


export type BillingAlertActiveQuery = { __typename?: 'QueryRoot', alerts: { __typename?: 'AlertConnection', edges: Array<{ __typename?: 'AlertEdge', node: { __typename?: 'Alert', alertType: AlertType, arguments: any, firedAt: string } }> } };

export type TaskUsageSpecsQueryVariables = Exact<{
  prefix: Scalars['Prefix']['input'];
  after?: InputMaybe<Scalars['String']['input']>;
}>;


export type TaskUsageSpecsQuery = { __typename?: 'QueryRoot', liveSpecs: { __typename?: 'LiveSpecRefConnection', edges: Array<{ __typename?: 'LiveSpecRefEdge', node: { __typename?: 'LiveSpecRef', catalogName: string, liveSpec?: { __typename?: 'LiveSpec', catalogType: CatalogType, isDisabled: boolean, readsFrom?: { __typename?: 'LiveSpecRefConnection', edges: Array<{ __typename?: 'LiveSpecRefEdge', cursor: string }> } | null } | null } }>, pageInfo: { __typename?: 'PageInfo', hasNextPage: boolean, endCursor?: string | null } } };

export type TaskUsageModelsQueryVariables = Exact<{
  names: Array<Scalars['Name']['input']> | Scalars['Name']['input'];
}>;


export type TaskUsageModelsQuery = { __typename?: 'QueryRoot', liveSpecs: { __typename?: 'LiveSpecRefConnection', edges: Array<{ __typename?: 'LiveSpecRefEdge', node: { __typename?: 'LiveSpecRef', catalogName: string, liveSpec?: { __typename?: 'LiveSpec', model?: any | null } | null } }> } };

export type TaskUsageStatsFieldsFragment = { __typename?: 'CatalogStats', catalogName: string, timestamp: string, statsSummary: { __typename?: 'CatalogStatsSummary', usageSeconds: string, readByMe: { __typename?: 'DocsAndBytes', bytesTotal: string }, writtenByMe: { __typename?: 'DocsAndBytes', bytesTotal: string } } };

export type TaskUsageInvoicesQueryVariables = Exact<{
  tenant: Scalars['String']['input'];
  filter?: InputMaybe<InvoiceFilter>;
  after?: InputMaybe<Scalars['String']['input']>;
}>;


export type TaskUsageInvoicesQuery = { __typename?: 'QueryRoot', tenant?: { __typename?: 'Tenant', billing: { __typename?: 'TenantBilling', invoices: { __typename?: 'InvoiceConnection', edges: Array<{ __typename?: 'InvoiceEdge', node: { __typename?: 'Invoice', dateStart: string, invoiceType: InvoiceType, lineItems: any, extra: any } }>, pageInfo: { __typename?: 'PageInfo', hasNextPage: boolean, endCursor?: string | null } } } } | null };

export type CatalogStatsQueryVariables = Exact<{
  by: CatalogStatsBy;
}>;


export type CatalogStatsQuery = { __typename?: 'QueryRoot', catalogStats: { __typename?: 'CatalogStatsConnection', edges: Array<{ __typename?: 'CatalogStatsEdge', node: { __typename?: 'CatalogStats', catalogName: string, grain: CatalogStatsGrain, timestamp: string, statsSummary: { __typename?: 'CatalogStatsSummary', readByMe: { __typename?: 'DocsAndBytes', docsTotal: string, bytesTotal: string }, writtenByMe: { __typename?: 'DocsAndBytes', docsTotal: string, bytesTotal: string }, readFromMe: { __typename?: 'DocsAndBytes', docsTotal: string, bytesTotal: string }, writtenToMe: { __typename?: 'DocsAndBytes', docsTotal: string, bytesTotal: string } } } }> } };

export type CatalogTaskStatsFieldsFragment = { __typename?: 'CatalogStats', catalogName: string, grain: CatalogStatsGrain, timestamp: string, statsSummary: { __typename?: 'CatalogStatsSummary', lastPublishedAt?: string | null }, taskStats?: { __typename?: 'CatalogTaskStats', capture: Array<{ __typename?: 'CaptureBindingStats', collection: string, lastPublishedAt?: string | null, out?: { __typename?: 'DocsAndBytes', docsTotal: string, bytesTotal: string } | null }>, materialize: Array<{ __typename?: 'MaterializeBindingStats', collection: string, bytesBehind: string, lastSourcePublishedAt?: string | null, right?: { __typename?: 'DocsAndBytes', docsTotal: string, bytesTotal: string } | null }> } | null };

export type ConnectorsGridQueryVariables = Exact<{
  filter?: InputMaybe<ConnectorsFilter>;
  after?: InputMaybe<Scalars['String']['input']>;
}>;


export type ConnectorsGridQuery = { __typename?: 'QueryRoot', connectors: { __typename?: 'ConnectorConnection', edges: Array<{ __typename?: 'ConnectorEdge', cursor: string, node: { __typename?: 'Connector', id: string, imageName: string, logoUrl?: string | null, title?: string | null, recommended: boolean, detail?: string | null, defaultSpec?: { __typename?: 'ConnectorSpec', id: string, imageTag: string, documentationUrl?: string | null, protocol?: ConnectorProto | null } | null } }>, pageInfo: { __typename?: 'PageInfo', hasNextPage: boolean, endCursor?: string | null } } };

export type ConnectorTagDataQueryVariables = Exact<{
  imageName: Scalars['String']['input'];
  fullImageName: Scalars['String']['input'];
}>;


export type ConnectorTagDataQuery = { __typename?: 'QueryRoot', connector?: { __typename?: 'Connector', id: string, imageName: string, logoUrl?: string | null, title?: string | null } | null, connectorSpec?: { __typename?: 'ConnectorSpec', id: string, imageTag: string, defaultCaptureInterval?: string | null, disableBackfill: boolean, documentationUrl?: string | null, endpointSpecSchema?: any | null, resourceSpecSchema?: any | null, protocol?: ConnectorProto | null } | null };

export type DataPlanesQueryVariables = Exact<{
  filter?: InputMaybe<DataPlanesFilter>;
  first?: InputMaybe<Scalars['Int']['input']>;
  after?: InputMaybe<Scalars['String']['input']>;
}>;


export type DataPlanesQuery = { __typename?: 'QueryRoot', dataPlanes: { __typename?: 'DataPlaneConnection', edges: Array<{ __typename?: 'DataPlaneEdge', node: { __typename?: 'DataPlane', name: string, cloudProvider: DataPlaneCloudProvider, region: string, isPublic: boolean, closed: boolean, fqdn: string, cidrBlocks: Array<string>, awsIamUserArn?: string | null, gcpServiceAccountEmail?: string | null, azureApplicationClientId?: string | null, azureApplicationName?: string | null } }>, pageInfo: { __typename?: 'PageInfo', hasNextPage: boolean, hasPreviousPage: boolean, startCursor?: string | null, endCursor?: string | null } } };

export type InviteLinksQueryVariables = Exact<{
  first?: InputMaybe<Scalars['Int']['input']>;
  after?: InputMaybe<Scalars['String']['input']>;
}>;


export type InviteLinksQuery = { __typename?: 'QueryRoot', inviteLinks: { __typename?: 'InviteLinkConnection', edges: Array<{ __typename?: 'InviteLinkEdge', cursor: string, node: { __typename?: 'InviteLink', token: string, ssoProviderId?: string | null, catalogPrefix: string, capability: Capability, singleUse: boolean, detail?: string | null, createdAt: string } }>, pageInfo: { __typename?: 'PageInfo', hasNextPage: boolean, hasPreviousPage: boolean, startCursor?: string | null, endCursor?: string | null } } };

export type CreateInviteLinkMutationVariables = Exact<{
  catalogPrefix: Scalars['Prefix']['input'];
  capability: Capability;
  singleUse: Scalars['Boolean']['input'];
  detail?: InputMaybe<Scalars['String']['input']>;
}>;


export type CreateInviteLinkMutation = { __typename?: 'MutationRoot', createInviteLink: { __typename?: 'InviteLink', token: string, catalogPrefix: string, capability: Capability, singleUse: boolean, detail?: string | null, createdAt: string } };

export type DeleteInviteLinkMutationVariables = Exact<{
  token: Scalars['UUID']['input'];
}>;


export type DeleteInviteLinkMutation = { __typename?: 'MutationRoot', deleteInviteLink: boolean };

export type RedeemInviteLinkMutationVariables = Exact<{
  token: Scalars['UUID']['input'];
}>;


export type RedeemInviteLinkMutation = { __typename?: 'MutationRoot', redeemInviteLink: { __typename?: 'RedeemInviteLinkResult', capability: Capability, catalogPrefix: string } };

export type LegalTermsQueryVariables = Exact<{
  type: LegalTermsType;
}>;


export type LegalTermsQuery = { __typename?: 'QueryRoot', legalTerms?: { __typename?: 'LegalTerms', text: string, id: string, version: number } | null };

export type LegalAcceptMutationVariables = Exact<{
  tenant: Scalars['String']['input'];
  termsId: Scalars['Id']['input'];
}>;


export type LegalAcceptMutation = { __typename?: 'MutationRoot', legalAccept: { __typename?: 'LegalTerms', id: string } };

export type LegalCheckQueryVariables = Exact<{
  tenant: Scalars['String']['input'];
  type: LegalTermsType;
  version: LegalConsentVersion;
}>;


export type LegalCheckQuery = { __typename?: 'QueryRoot', legalCheck: boolean };

export type LiveSpecsQueryQueryVariables = Exact<{
  prefix: Scalars['Prefix']['input'];
  after?: InputMaybe<Scalars['String']['input']>;
}>;


export type LiveSpecsQueryQuery = { __typename?: 'QueryRoot', liveSpecs: { __typename?: 'LiveSpecRefConnection', edges: Array<{ __typename?: 'LiveSpecRefEdge', cursor: string, node: { __typename?: 'LiveSpecRef', catalogName: string, liveSpec?: { __typename?: 'LiveSpec', catalogType: CatalogType } | null } }>, pageInfo: { __typename?: 'PageInfo', hasNextPage: boolean, endCursor?: string | null } } };

export type PrivateLinkFieldsFragment = { __typename?: 'PrivateLink', id: string, detail?: string | null, createdAt: string, observedAt?: string | null, status: PrivateLinkProvisioningStatus, error?: string | null, details?: any | null, config:
    | { __typename: 'AWSPrivateLink', serviceName: string, region: string, serviceRegion?: string | null, azIds: Array<string> }
    | { __typename: 'AzurePrivateLink', serviceName: string, location: string, resourceType?: string | null, dnsName?: string | null }
    | { __typename: 'GCPPrivateServiceConnect', serviceAttachment: string, region: string, dnsZoneName: string, dnsRecordNames: Array<string>, allPorts: boolean }
   };

export type DataPlanePrivateLinksQueryVariables = Exact<{
  tenant: Scalars['String']['input'];
}>;


export type DataPlanePrivateLinksQuery = { __typename?: 'QueryRoot', dataPlanes: { __typename?: 'DataPlaneConnection', edges: Array<{ __typename?: 'DataPlaneEdge', node: { __typename?: 'DataPlane', name: string, cloudProvider: DataPlaneCloudProvider, region: string, fqdn: string, cidrBlocks: Array<string>, privateLinks: Array<{ __typename?: 'PrivateLink', id: string, detail?: string | null, createdAt: string, observedAt?: string | null, status: PrivateLinkProvisioningStatus, error?: string | null, details?: any | null, config:
            | { __typename: 'AWSPrivateLink', serviceName: string, region: string, serviceRegion?: string | null, azIds: Array<string> }
            | { __typename: 'AzurePrivateLink', serviceName: string, location: string, resourceType?: string | null, dnsName?: string | null }
            | { __typename: 'GCPPrivateServiceConnect', serviceAttachment: string, region: string, dnsZoneName: string, dnsRecordNames: Array<string>, allPorts: boolean }
           }> } }> } };

export type AddDataPlanePrivateLinkMutationVariables = Exact<{
  dataPlaneName: Scalars['String']['input'];
  config: PrivateLinkConfigInput;
  detail?: InputMaybe<Scalars['String']['input']>;
}>;


export type AddDataPlanePrivateLinkMutation = { __typename?: 'MutationRoot', addDataPlanePrivateLink: { __typename?: 'PrivateLink', id: string } };

export type UpdateDataPlanePrivateLinkMutationVariables = Exact<{
  id: Scalars['Id']['input'];
  config: PrivateLinkConfigInput;
  detail?: InputMaybe<Scalars['String']['input']>;
}>;


export type UpdateDataPlanePrivateLinkMutation = { __typename?: 'MutationRoot', updateDataPlanePrivateLink: { __typename?: 'PrivateLink', id: string, detail?: string | null, createdAt: string, observedAt?: string | null, status: PrivateLinkProvisioningStatus, error?: string | null, details?: any | null, config:
      | { __typename: 'AWSPrivateLink', serviceName: string, region: string, serviceRegion?: string | null, azIds: Array<string> }
      | { __typename: 'AzurePrivateLink', serviceName: string, location: string, resourceType?: string | null, dnsName?: string | null }
      | { __typename: 'GCPPrivateServiceConnect', serviceAttachment: string, region: string, dnsZoneName: string, dnsRecordNames: Array<string>, allPorts: boolean }
     } };

export type RemoveDataPlanePrivateLinkMutationVariables = Exact<{
  id: Scalars['Id']['input'];
}>;


export type RemoveDataPlanePrivateLinkMutation = { __typename?: 'MutationRoot', removeDataPlanePrivateLink: string };

export type PublicDataPlanesQueryVariables = Exact<{
  first?: InputMaybe<Scalars['Int']['input']>;
  after?: InputMaybe<Scalars['String']['input']>;
}>;


export type PublicDataPlanesQuery = { __typename?: 'QueryRoot', publicDataPlanes: { __typename?: 'PublicDataPlaneConnection', edges: Array<{ __typename?: 'PublicDataPlaneEdge', node: { __typename?: 'PublicDataPlane', name: string, cloudProvider: DataPlaneCloudProvider, region: string } }>, pageInfo: { __typename?: 'PageInfo', hasNextPage: boolean, hasPreviousPage: boolean, startCursor?: string | null, endCursor?: string | null } } };

export type RefreshTokensQueryVariables = Exact<{
  first?: InputMaybe<Scalars['Int']['input']>;
  after?: InputMaybe<Scalars['String']['input']>;
}>;


export type RefreshTokensQuery = { __typename?: 'QueryRoot', refreshTokens: { __typename?: 'RefreshTokenInfoConnection', edges: Array<{ __typename?: 'RefreshTokenInfoEdge', cursor: string, node: { __typename?: 'RefreshTokenInfo', id: string, detail?: string | null, createdAt: string, uses: number, expired: boolean } }>, pageInfo: { __typename?: 'PageInfo', hasNextPage: boolean, hasPreviousPage: boolean, startCursor?: string | null, endCursor?: string | null } } };

export type CreateRefreshTokenMutationVariables = Exact<{
  detail?: InputMaybe<Scalars['String']['input']>;
  multiUse: Scalars['Boolean']['input'];
  validFor: Scalars['String']['input'];
}>;


export type CreateRefreshTokenMutation = { __typename?: 'MutationRoot', createRefreshToken: { __typename?: 'RefreshTokenResult', id: string, secret: any } };

export type RevokeRefreshTokenMutationVariables = Exact<{
  id: Scalars['Id']['input'];
}>;


export type RevokeRefreshTokenMutation = { __typename?: 'MutationRoot', revokeRefreshToken: boolean };

export type CreateStorageMappingMutationVariables = Exact<{
  catalogPrefix: Scalars['Prefix']['input'];
  spec: Scalars['JSON']['input'];
  detail?: InputMaybe<Scalars['String']['input']>;
}>;


export type CreateStorageMappingMutation = { __typename?: 'MutationRoot', createStorageMapping: { __typename?: 'CreateStorageMappingResult', catalogPrefix: string } };

export type UpdateStorageMappingMutationVariables = Exact<{
  catalogPrefix: Scalars['Prefix']['input'];
  spec: Scalars['JSON']['input'];
  detail?: InputMaybe<Scalars['String']['input']>;
}>;


export type UpdateStorageMappingMutation = { __typename?: 'MutationRoot', updateStorageMapping: { __typename?: 'UpdateStorageMappingResult', catalogPrefix: string, republish: boolean } };

export type TestConnectionHealthMutationVariables = Exact<{
  catalogPrefix: Scalars['Prefix']['input'];
  spec: Scalars['JSON']['input'];
}>;


export type TestConnectionHealthMutation = { __typename?: 'MutationRoot', testConnectionHealth: { __typename?: 'ConnectionHealthTestResult', results: Array<{ __typename?: 'StorageHealthItem', fragmentStore: any, dataPlaneName: string, error?: string | null }> } };

export type StorageMappingQueryQueryVariables = Exact<{
  prefix: Scalars['String']['input'];
  after?: InputMaybe<Scalars['String']['input']>;
}>;


export type StorageMappingQueryQuery = { __typename?: 'QueryRoot', storageMappings: { __typename?: 'StorageMappingConnection', edges: Array<{ __typename?: 'StorageMappingEdge', cursor: string, node: { __typename?: 'StorageMapping', catalogPrefix: string, spec: any } }>, pageInfo: { __typename?: 'PageInfo', hasNextPage: boolean, hasPreviousPage: boolean, startCursor?: string | null, endCursor?: string | null } } };

export type StorageMappingsTableQueryVariables = Exact<{
  prefix: Scalars['String']['input'];
  first?: InputMaybe<Scalars['Int']['input']>;
  after?: InputMaybe<Scalars['String']['input']>;
}>;


export type StorageMappingsTableQuery = { __typename?: 'QueryRoot', storageMappings: { __typename?: 'StorageMappingConnection', edges: Array<{ __typename?: 'StorageMappingEdge', cursor: string, node: { __typename?: 'StorageMapping', catalogPrefix: string, spec: any } }>, pageInfo: { __typename?: 'PageInfo', hasNextPage: boolean, hasPreviousPage: boolean, startCursor?: string | null, endCursor?: string | null } } };

export type TenantCreateMutationVariables = Exact<{
  name: Scalars['String']['input'];
  dataPlane: Scalars['String']['input'];
  submittingUserAgreesToTermsId: Scalars['Id']['input'];
  survey?: InputMaybe<Scalars['JSON']['input']>;
}>;


export type TenantCreateMutation = { __typename?: 'MutationRoot', tenantCreate: boolean };

export type AlertingOverviewQueryQueryVariables = Exact<{
  prefix: Scalars['String']['input'];
  active?: InputMaybe<Scalars['Boolean']['input']>;
}>;


export type AlertingOverviewQueryQuery = { __typename?: 'QueryRoot', alerts: { __typename?: 'AlertConnection', edges: Array<{ __typename?: 'AlertEdge', node: { __typename?: 'Alert', alertType: AlertType, firedAt: string, catalogName: string, resolvedAt?: string | null, alertDetails: any } }> } };

export type ActiveAlertCountQueryVariables = Exact<{
  catalogName: Scalars['Name']['input'];
}>;


export type ActiveAlertCountQuery = { __typename?: 'QueryRoot', liveSpecs: { __typename?: 'LiveSpecRefConnection', edges: Array<{ __typename?: 'LiveSpecRefEdge', cursor: string, node: { __typename?: 'LiveSpecRef', activeAlerts?: Array<{ __typename?: 'Alert', alertType: AlertType }> | null } }> } };

export type ActiveAlertsQueryQueryVariables = Exact<{
  catalogName?: InputMaybe<Array<Scalars['Name']['input']> | Scalars['Name']['input']>;
}>;


export type ActiveAlertsQueryQuery = { __typename?: 'QueryRoot', liveSpecs: { __typename?: 'LiveSpecRefConnection', edges: Array<{ __typename?: 'LiveSpecRefEdge', node: { __typename?: 'LiveSpecRef', activeAlerts?: Array<{ __typename?: 'Alert', alertType: AlertType, catalogName: string, firedAt: string, alertDetails: any }> | null } }> } };

export type AlertHistoryQueryQueryVariables = Exact<{
  catalogName?: InputMaybe<Array<Scalars['Name']['input']> | Scalars['Name']['input']>;
  before?: InputMaybe<Scalars['String']['input']>;
  last: Scalars['Int']['input'];
}>;


export type AlertHistoryQueryQuery = { __typename?: 'QueryRoot', liveSpecs: { __typename?: 'LiveSpecRefConnection', edges: Array<{ __typename?: 'LiveSpecRefEdge', node: { __typename?: 'LiveSpecRef', alertHistory?: { __typename?: 'AlertConnection', edges: Array<{ __typename?: 'AlertEdge', cursor: string, node: { __typename?: 'Alert', alertType: AlertType, catalogName: string, firedAt: string, resolvedAt?: string | null, alertDetails: any } }>, pageInfo: { __typename?: 'PageInfo', hasNextPage: boolean, hasPreviousPage: boolean, startCursor?: string | null, endCursor?: string | null } } | null } }> } };

export type CreateDiscoverMutationVariables = Exact<{
  draftId: Scalars['Id']['input'];
  captureName: Scalars['Name']['input'];
  dataPlane?: InputMaybe<Scalars['String']['input']>;
}>;


export type CreateDiscoverMutation = { __typename?: 'MutationRoot', createDiscover: { __typename?: 'Discover', id: string } };

export type CreateDraftMutationVariables = Exact<{
  detail?: InputMaybe<Scalars['String']['input']>;
}>;


export type CreateDraftMutation = { __typename?: 'MutationRoot', createDraft: { __typename?: 'Draft', id: string } };

export type StageDraftSpecsMutationVariables = Exact<{
  draftId: Scalars['Id']['input'];
  specs: Array<DraftSpecInput> | DraftSpecInput;
}>;


export type StageDraftSpecsMutation = { __typename?: 'MutationRoot', stageDraftSpecs: Array<string> };

export type GetSecretQueryVariables = Exact<{
  secretName: Scalars['String']['input'];
}>;


export type GetSecretQuery = { __typename?: 'QueryRoot', secrets: { __typename?: 'SecretConnection', edges: Array<{ __typename?: 'SecretEdge', node: { __typename?: 'Secret', catalogName: string, secretId: string } }> } };

export type SetSecretMutationVariables = Exact<{
  catalogName: Scalars['Name']['input'];
  document: Scalars['JSON']['input'];
}>;


export type SetSecretMutation = { __typename?: 'MutationRoot', setSecret: { __typename?: 'SetSecretResult', changed: boolean, secret: { __typename?: 'Secret', catalogName: string, secretId: string } } };

export type CapabilitiesQueryVariables = Exact<{
  prefixes: Array<Scalars['String']['input']> | Scalars['String']['input'];
}>;


export type CapabilitiesQuery = { __typename?: 'QueryRoot', prefixes: { __typename?: 'PrefixRefConnection', edges: Array<{ __typename?: 'PrefixRefEdge', node: { __typename?: 'PrefixRef', capabilities: Array<CapabilityBundle> } }> } };

export type PageInfoFieldsFragment = { __typename?: 'PageInfo', hasNextPage: boolean, hasPreviousPage: boolean, startCursor?: string | null, endCursor?: string | null };

export type AuthRolesQueryQueryVariables = Exact<{
  after?: InputMaybe<Scalars['String']['input']>;
}>;


export type AuthRolesQueryQuery = { __typename?: 'QueryRoot', prefixes: { __typename?: 'PrefixRefConnection', edges: Array<{ __typename?: 'PrefixRefEdge', node: { __typename?: 'PrefixRef', prefix: string, userCapability: Capability } }>, pageInfo: { __typename?: 'PageInfo', hasNextPage: boolean, endCursor?: string | null } } };

export const BillingPaymentMethodFieldsFragmentDoc = {"kind":"Document","definitions":[{"kind":"FragmentDefinition","name":{"kind":"Name","value":"BillingPaymentMethodFields"},"typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"PaymentMethod"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"type"}},{"kind":"Field","name":{"kind":"Name","value":"billingDetails"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"name"}}]}},{"kind":"Field","name":{"kind":"Name","value":"card"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"brand"}},{"kind":"Field","name":{"kind":"Name","value":"last4"}},{"kind":"Field","name":{"kind":"Name","value":"expMonth"}},{"kind":"Field","name":{"kind":"Name","value":"expYear"}}]}},{"kind":"Field","name":{"kind":"Name","value":"usBankAccount"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"bankName"}},{"kind":"Field","name":{"kind":"Name","value":"last4"}}]}}]}}]} as unknown as DocumentNode<BillingPaymentMethodFieldsFragment, unknown>;
export const BillingContactFieldsFragmentDoc = {"kind":"Document","definitions":[{"kind":"FragmentDefinition","name":{"kind":"Name","value":"BillingContactFields"},"typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"BillingContact"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"name"}},{"kind":"Field","name":{"kind":"Name","value":"emails"}},{"kind":"Field","name":{"kind":"Name","value":"address"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"line1"}},{"kind":"Field","name":{"kind":"Name","value":"line2"}},{"kind":"Field","name":{"kind":"Name","value":"city"}},{"kind":"Field","name":{"kind":"Name","value":"state"}},{"kind":"Field","name":{"kind":"Name","value":"postalCode"}},{"kind":"Field","name":{"kind":"Name","value":"country"}}]}}]}}]} as unknown as DocumentNode<BillingContactFieldsFragment, unknown>;
export const TaskUsageStatsFieldsFragmentDoc = {"kind":"Document","definitions":[{"kind":"FragmentDefinition","name":{"kind":"Name","value":"TaskUsageStatsFields"},"typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"CatalogStats"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"catalogName"}},{"kind":"Field","name":{"kind":"Name","value":"timestamp"}},{"kind":"Field","name":{"kind":"Name","value":"statsSummary"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"readByMe"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"bytesTotal"}}]}},{"kind":"Field","name":{"kind":"Name","value":"writtenByMe"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"bytesTotal"}}]}},{"kind":"Field","name":{"kind":"Name","value":"usageSeconds"}}]}}]}}]} as unknown as DocumentNode<TaskUsageStatsFieldsFragment, unknown>;
export const CatalogTaskStatsFieldsFragmentDoc = {"kind":"Document","definitions":[{"kind":"FragmentDefinition","name":{"kind":"Name","value":"CatalogTaskStatsFields"},"typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"CatalogStats"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"catalogName"}},{"kind":"Field","name":{"kind":"Name","value":"grain"}},{"kind":"Field","name":{"kind":"Name","value":"timestamp"}},{"kind":"Field","name":{"kind":"Name","value":"statsSummary"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"lastPublishedAt"}}]}},{"kind":"Field","name":{"kind":"Name","value":"taskStats"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"capture"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"collection"}},{"kind":"Field","name":{"kind":"Name","value":"lastPublishedAt"}},{"kind":"Field","name":{"kind":"Name","value":"out"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"docsTotal"}},{"kind":"Field","name":{"kind":"Name","value":"bytesTotal"}}]}}]}},{"kind":"Field","name":{"kind":"Name","value":"materialize"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"collection"}},{"kind":"Field","name":{"kind":"Name","value":"bytesBehind"}},{"kind":"Field","name":{"kind":"Name","value":"lastSourcePublishedAt"}},{"kind":"Field","name":{"kind":"Name","value":"right"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"docsTotal"}},{"kind":"Field","name":{"kind":"Name","value":"bytesTotal"}}]}}]}}]}}]}}]} as unknown as DocumentNode<CatalogTaskStatsFieldsFragment, unknown>;
export const PrivateLinkFieldsFragmentDoc = {"kind":"Document","definitions":[{"kind":"FragmentDefinition","name":{"kind":"Name","value":"PrivateLinkFields"},"typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"PrivateLink"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"detail"}},{"kind":"Field","name":{"kind":"Name","value":"createdAt"}},{"kind":"Field","name":{"kind":"Name","value":"observedAt"}},{"kind":"Field","name":{"kind":"Name","value":"status"}},{"kind":"Field","name":{"kind":"Name","value":"error"}},{"kind":"Field","name":{"kind":"Name","value":"details"}},{"kind":"Field","name":{"kind":"Name","value":"config"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"__typename"}},{"kind":"InlineFragment","typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"AWSPrivateLink"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"serviceName"}},{"kind":"Field","name":{"kind":"Name","value":"region"}},{"kind":"Field","name":{"kind":"Name","value":"serviceRegion"}},{"kind":"Field","name":{"kind":"Name","value":"azIds"}}]}},{"kind":"InlineFragment","typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"AzurePrivateLink"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"serviceName"}},{"kind":"Field","name":{"kind":"Name","value":"location"}},{"kind":"Field","name":{"kind":"Name","value":"resourceType"}},{"kind":"Field","name":{"kind":"Name","value":"dnsName"}}]}},{"kind":"InlineFragment","typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"GCPPrivateServiceConnect"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"serviceAttachment"}},{"kind":"Field","name":{"kind":"Name","value":"region"}},{"kind":"Field","name":{"kind":"Name","value":"dnsZoneName"}},{"kind":"Field","name":{"kind":"Name","value":"dnsRecordNames"}},{"kind":"Field","name":{"kind":"Name","value":"allPorts"}}]}}]}}]}}]} as unknown as DocumentNode<PrivateLinkFieldsFragment, unknown>;
export const PageInfoFieldsFragmentDoc = {"kind":"Document","definitions":[{"kind":"FragmentDefinition","name":{"kind":"Name","value":"PageInfoFields"},"typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"PageInfo"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"hasNextPage"}},{"kind":"Field","name":{"kind":"Name","value":"hasPreviousPage"}},{"kind":"Field","name":{"kind":"Name","value":"startCursor"}},{"kind":"Field","name":{"kind":"Name","value":"endCursor"}}]}}]} as unknown as DocumentNode<PageInfoFieldsFragment, unknown>;
export const AlertConfigsDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"AlertConfigs"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"filter"}},"type":{"kind":"NamedType","name":{"kind":"Name","value":"AlertConfigsFilter"}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"after"}},"type":{"kind":"NamedType","name":{"kind":"Name","value":"String"}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"first"}},"type":{"kind":"NamedType","name":{"kind":"Name","value":"Int"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"alertConfigs"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"filter"},"value":{"kind":"Variable","name":{"kind":"Name","value":"filter"}}},{"kind":"Argument","name":{"kind":"Name","value":"after"},"value":{"kind":"Variable","name":{"kind":"Name","value":"after"}}},{"kind":"Argument","name":{"kind":"Name","value":"first"},"value":{"kind":"Variable","name":{"kind":"Name","value":"first"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"edges"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"node"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"catalogPrefixOrName"}},{"kind":"Field","name":{"kind":"Name","value":"config"}},{"kind":"Field","name":{"kind":"Name","value":"createdAt"}},{"kind":"Field","name":{"kind":"Name","value":"detail"}},{"kind":"Field","name":{"kind":"Name","value":"effective"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"config"}},{"kind":"Field","name":{"kind":"Name","value":"provenance"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"source"}}]}}]}},{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"lastModifiedBy"}},{"kind":"Field","name":{"kind":"Name","value":"updatedAt"}}]}}]}},{"kind":"Field","name":{"kind":"Name","value":"pageInfo"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"endCursor"}},{"kind":"Field","name":{"kind":"Name","value":"hasNextPage"}}]}}]}}]}}]} as unknown as DocumentNode<AlertConfigsQuery, AlertConfigsQueryVariables>;
export const UpdateAlertConfigMutationDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"mutation","name":{"kind":"Name","value":"UpdateAlertConfigMutation"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"catalogPrefixOrName"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"String"}}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"config"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"JSON"}}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"detail"}},"type":{"kind":"NamedType","name":{"kind":"Name","value":"String"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"updateAlertConfig"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"catalogPrefixOrName"},"value":{"kind":"Variable","name":{"kind":"Name","value":"catalogPrefixOrName"}}},{"kind":"Argument","name":{"kind":"Name","value":"config"},"value":{"kind":"Variable","name":{"kind":"Name","value":"config"}}},{"kind":"Argument","name":{"kind":"Name","value":"detail"},"value":{"kind":"Variable","name":{"kind":"Name","value":"detail"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"catalogPrefixOrName"}}]}}]}}]} as unknown as DocumentNode<UpdateAlertConfigMutationMutation, UpdateAlertConfigMutationMutationVariables>;
export const CreateAlertSubscriptionMutationDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"mutation","name":{"kind":"Name","value":"CreateAlertSubscriptionMutation"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"prefix"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"Prefix"}}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"email"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"String"}}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"alertTypes"}},"type":{"kind":"ListType","type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"AlertType"}}}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"detail"}},"type":{"kind":"NamedType","name":{"kind":"Name","value":"String"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"createAlertSubscription"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"prefix"},"value":{"kind":"Variable","name":{"kind":"Name","value":"prefix"}}},{"kind":"Argument","name":{"kind":"Name","value":"email"},"value":{"kind":"Variable","name":{"kind":"Name","value":"email"}}},{"kind":"Argument","name":{"kind":"Name","value":"alertTypes"},"value":{"kind":"Variable","name":{"kind":"Name","value":"alertTypes"}}},{"kind":"Argument","name":{"kind":"Name","value":"detail"},"value":{"kind":"Variable","name":{"kind":"Name","value":"detail"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"catalogPrefix"}},{"kind":"Field","name":{"kind":"Name","value":"email"}}]}}]}}]} as unknown as DocumentNode<CreateAlertSubscriptionMutationMutation, CreateAlertSubscriptionMutationMutationVariables>;
export const DeleteAlertSubscriptionMutationDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"mutation","name":{"kind":"Name","value":"DeleteAlertSubscriptionMutation"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"prefix"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"Prefix"}}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"email"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"String"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"deleteAlertSubscription"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"prefix"},"value":{"kind":"Variable","name":{"kind":"Name","value":"prefix"}}},{"kind":"Argument","name":{"kind":"Name","value":"email"},"value":{"kind":"Variable","name":{"kind":"Name","value":"email"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"catalogPrefix"}},{"kind":"Field","name":{"kind":"Name","value":"email"}}]}}]}}]} as unknown as DocumentNode<DeleteAlertSubscriptionMutationMutation, DeleteAlertSubscriptionMutationMutationVariables>;
export const AlertSubscriptionsDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"AlertSubscriptions"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"prefix"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"Prefix"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"alertSubscriptions"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"by"},"value":{"kind":"ObjectValue","fields":[{"kind":"ObjectField","name":{"kind":"Name","value":"prefix"},"value":{"kind":"Variable","name":{"kind":"Name","value":"prefix"}}}]}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"alertTypes"}},{"kind":"Field","name":{"kind":"Name","value":"catalogPrefix"}},{"kind":"Field","name":{"kind":"Name","value":"email"}}]}}]}}]} as unknown as DocumentNode<AlertSubscriptionsQuery, AlertSubscriptionsQueryVariables>;
export const UpdateAlertSubscriptionMutationDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"mutation","name":{"kind":"Name","value":"UpdateAlertSubscriptionMutation"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"prefix"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"Prefix"}}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"email"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"String"}}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"alertTypes"}},"type":{"kind":"ListType","type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"AlertType"}}}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"detail"}},"type":{"kind":"NamedType","name":{"kind":"Name","value":"String"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"updateAlertSubscription"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"prefix"},"value":{"kind":"Variable","name":{"kind":"Name","value":"prefix"}}},{"kind":"Argument","name":{"kind":"Name","value":"email"},"value":{"kind":"Variable","name":{"kind":"Name","value":"email"}}},{"kind":"Argument","name":{"kind":"Name","value":"alertTypes"},"value":{"kind":"Variable","name":{"kind":"Name","value":"alertTypes"}}},{"kind":"Argument","name":{"kind":"Name","value":"detail"},"value":{"kind":"Variable","name":{"kind":"Name","value":"detail"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"catalogPrefix"}},{"kind":"Field","name":{"kind":"Name","value":"email"}}]}}]}}]} as unknown as DocumentNode<UpdateAlertSubscriptionMutationMutation, UpdateAlertSubscriptionMutationMutationVariables>;
export const AlertTypeDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"AlertType"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"alertTypes"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"alertType"}},{"kind":"Field","name":{"kind":"Name","value":"description"}},{"kind":"Field","name":{"kind":"Name","value":"displayName"}},{"kind":"Field","name":{"kind":"Name","value":"isDefault"}},{"kind":"Field","name":{"kind":"Name","value":"isSystem"}}]}}]}}]} as unknown as DocumentNode<AlertTypeQuery, AlertTypeQueryVariables>;
export const EffectiveAlertConfigDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"EffectiveAlertConfig"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"catalogPrefixOrName"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"String"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"effectiveAlertConfig"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"catalogPrefixOrName"},"value":{"kind":"Variable","name":{"kind":"Name","value":"catalogPrefixOrName"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"config"}}]}}]}}]} as unknown as DocumentNode<EffectiveAlertConfigQuery, EffectiveAlertConfigQueryVariables>;
export const TenantBillingPlanDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"TenantBillingPlan"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"tenant"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"String"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"tenant"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"name"},"value":{"kind":"Variable","name":{"kind":"Name","value":"tenant"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"billing"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"plan"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"__typename"}},{"kind":"InlineFragment","typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"SelfServePlan"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"phase"}},{"kind":"Field","name":{"kind":"Name","value":"collectionMethod"}},{"kind":"Field","name":{"kind":"Name","value":"trial"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"start"}},{"kind":"Field","name":{"kind":"Name","value":"end"}}]}},{"kind":"Field","name":{"kind":"Name","value":"dataTiers"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"rateCents"}},{"kind":"Field","name":{"kind":"Name","value":"quantity"}}]}},{"kind":"Field","name":{"kind":"Name","value":"usageTiers"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"rateCents"}},{"kind":"Field","name":{"kind":"Name","value":"quantity"}}]}}]}},{"kind":"InlineFragment","typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"ContractPlan"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"collectionMethod"}},{"kind":"Field","name":{"kind":"Name","value":"paymentProvider"}},{"kind":"Field","name":{"kind":"Name","value":"dataTiers"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"rateCents"}},{"kind":"Field","name":{"kind":"Name","value":"quantity"}}]}},{"kind":"Field","name":{"kind":"Name","value":"usageTiers"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"rateCents"}},{"kind":"Field","name":{"kind":"Name","value":"quantity"}}]}}]}}]}}]}}]}}]}}]} as unknown as DocumentNode<TenantBillingPlanQuery, TenantBillingPlanQueryVariables>;
export const TenantBillingMonthToDateDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"TenantBillingMonthToDate"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"tenant"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"String"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"tenant"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"name"},"value":{"kind":"Variable","name":{"kind":"Name","value":"tenant"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"billing"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"monthToDate"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"chargesCents"}},{"kind":"Field","name":{"kind":"Name","value":"projectedSubtotalCents"}},{"kind":"Field","name":{"kind":"Name","value":"days"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"date"}},{"kind":"Field","name":{"kind":"Name","value":"chargesCents"}},{"kind":"Field","name":{"kind":"Name","value":"projected"}}]}}]}}]}}]}}]}}]} as unknown as DocumentNode<TenantBillingMonthToDateQuery, TenantBillingMonthToDateQueryVariables>;
export const TenantBillingInvoicesDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"TenantBillingInvoices"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"tenant"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"String"}}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"filter"}},"type":{"kind":"NamedType","name":{"kind":"Name","value":"InvoiceFilter"}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"first"}},"type":{"kind":"NamedType","name":{"kind":"Name","value":"Int"}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"after"}},"type":{"kind":"NamedType","name":{"kind":"Name","value":"String"}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"withStripe"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"Boolean"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"tenant"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"name"},"value":{"kind":"Variable","name":{"kind":"Name","value":"tenant"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"billing"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"invoices"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"filter"},"value":{"kind":"Variable","name":{"kind":"Name","value":"filter"}}},{"kind":"Argument","name":{"kind":"Name","value":"first"},"value":{"kind":"Variable","name":{"kind":"Name","value":"first"}}},{"kind":"Argument","name":{"kind":"Name","value":"after"},"value":{"kind":"Variable","name":{"kind":"Name","value":"after"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"edges"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"node"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"dateStart"}},{"kind":"Field","name":{"kind":"Name","value":"dateEnd"}},{"kind":"Field","name":{"kind":"Name","value":"invoiceType"}},{"kind":"Field","name":{"kind":"Name","value":"subtotal"}},{"kind":"Field","name":{"kind":"Name","value":"lineItems"}},{"kind":"Field","name":{"kind":"Name","value":"extra"}},{"kind":"Field","name":{"kind":"Name","value":"status"},"directives":[{"kind":"Directive","name":{"kind":"Name","value":"include"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"if"},"value":{"kind":"Variable","name":{"kind":"Name","value":"withStripe"}}}]}]},{"kind":"Field","name":{"kind":"Name","value":"invoicePdf"},"directives":[{"kind":"Directive","name":{"kind":"Name","value":"include"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"if"},"value":{"kind":"Variable","name":{"kind":"Name","value":"withStripe"}}}]}]},{"kind":"Field","name":{"kind":"Name","value":"hostedInvoiceUrl"},"directives":[{"kind":"Directive","name":{"kind":"Name","value":"include"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"if"},"value":{"kind":"Variable","name":{"kind":"Name","value":"withStripe"}}}]}]}]}}]}},{"kind":"Field","name":{"kind":"Name","value":"pageInfo"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"hasNextPage"}},{"kind":"Field","name":{"kind":"Name","value":"endCursor"}}]}}]}}]}}]}}]}}]} as unknown as DocumentNode<TenantBillingInvoicesQuery, TenantBillingInvoicesQueryVariables>;
export const TenantBillingPaymentMethodsDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"TenantBillingPaymentMethods"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"tenant"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"String"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"tenant"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"name"},"value":{"kind":"Variable","name":{"kind":"Name","value":"tenant"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"billing"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"primaryPaymentMethod"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}}]}},{"kind":"Field","name":{"kind":"Name","value":"paymentMethods"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"FragmentSpread","name":{"kind":"Name","value":"BillingPaymentMethodFields"}}]}}]}}]}}]}},{"kind":"FragmentDefinition","name":{"kind":"Name","value":"BillingPaymentMethodFields"},"typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"PaymentMethod"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"type"}},{"kind":"Field","name":{"kind":"Name","value":"billingDetails"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"name"}}]}},{"kind":"Field","name":{"kind":"Name","value":"card"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"brand"}},{"kind":"Field","name":{"kind":"Name","value":"last4"}},{"kind":"Field","name":{"kind":"Name","value":"expMonth"}},{"kind":"Field","name":{"kind":"Name","value":"expYear"}}]}},{"kind":"Field","name":{"kind":"Name","value":"usBankAccount"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"bankName"}},{"kind":"Field","name":{"kind":"Name","value":"last4"}}]}}]}}]} as unknown as DocumentNode<TenantBillingPaymentMethodsQuery, TenantBillingPaymentMethodsQueryVariables>;
export const CreateBillingSetupIntentDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"mutation","name":{"kind":"Name","value":"CreateBillingSetupIntent"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"tenant"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"String"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"createBillingSetupIntent"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"tenant"},"value":{"kind":"Variable","name":{"kind":"Name","value":"tenant"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"clientSecret"}}]}}]}}]} as unknown as DocumentNode<CreateBillingSetupIntentMutation, CreateBillingSetupIntentMutationVariables>;
export const SetBillingPaymentMethodDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"mutation","name":{"kind":"Name","value":"SetBillingPaymentMethod"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"tenant"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"String"}}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"paymentMethodId"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"String"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"setBillingPaymentMethod"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"tenant"},"value":{"kind":"Variable","name":{"kind":"Name","value":"tenant"}}},{"kind":"Argument","name":{"kind":"Name","value":"paymentMethodId"},"value":{"kind":"Variable","name":{"kind":"Name","value":"paymentMethodId"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"primaryPaymentMethod"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}}]}},{"kind":"Field","name":{"kind":"Name","value":"paymentMethods"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"FragmentSpread","name":{"kind":"Name","value":"BillingPaymentMethodFields"}}]}}]}}]}},{"kind":"FragmentDefinition","name":{"kind":"Name","value":"BillingPaymentMethodFields"},"typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"PaymentMethod"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"type"}},{"kind":"Field","name":{"kind":"Name","value":"billingDetails"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"name"}}]}},{"kind":"Field","name":{"kind":"Name","value":"card"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"brand"}},{"kind":"Field","name":{"kind":"Name","value":"last4"}},{"kind":"Field","name":{"kind":"Name","value":"expMonth"}},{"kind":"Field","name":{"kind":"Name","value":"expYear"}}]}},{"kind":"Field","name":{"kind":"Name","value":"usBankAccount"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"bankName"}},{"kind":"Field","name":{"kind":"Name","value":"last4"}}]}}]}}]} as unknown as DocumentNode<SetBillingPaymentMethodMutation, SetBillingPaymentMethodMutationVariables>;
export const DeleteBillingPaymentMethodDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"mutation","name":{"kind":"Name","value":"DeleteBillingPaymentMethod"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"tenant"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"String"}}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"paymentMethodId"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"String"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"deleteBillingPaymentMethod"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"tenant"},"value":{"kind":"Variable","name":{"kind":"Name","value":"tenant"}}},{"kind":"Argument","name":{"kind":"Name","value":"paymentMethodId"},"value":{"kind":"Variable","name":{"kind":"Name","value":"paymentMethodId"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"primaryPaymentMethod"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}}]}},{"kind":"Field","name":{"kind":"Name","value":"paymentMethods"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"FragmentSpread","name":{"kind":"Name","value":"BillingPaymentMethodFields"}}]}}]}}]}},{"kind":"FragmentDefinition","name":{"kind":"Name","value":"BillingPaymentMethodFields"},"typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"PaymentMethod"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"type"}},{"kind":"Field","name":{"kind":"Name","value":"billingDetails"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"name"}}]}},{"kind":"Field","name":{"kind":"Name","value":"card"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"brand"}},{"kind":"Field","name":{"kind":"Name","value":"last4"}},{"kind":"Field","name":{"kind":"Name","value":"expMonth"}},{"kind":"Field","name":{"kind":"Name","value":"expYear"}}]}},{"kind":"Field","name":{"kind":"Name","value":"usBankAccount"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"bankName"}},{"kind":"Field","name":{"kind":"Name","value":"last4"}}]}}]}}]} as unknown as DocumentNode<DeleteBillingPaymentMethodMutation, DeleteBillingPaymentMethodMutationVariables>;
export const TenantBillingContactDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"TenantBillingContact"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"tenant"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"String"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"tenant"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"name"},"value":{"kind":"Variable","name":{"kind":"Name","value":"tenant"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"billing"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"contact"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"FragmentSpread","name":{"kind":"Name","value":"BillingContactFields"}}]}}]}}]}}]}},{"kind":"FragmentDefinition","name":{"kind":"Name","value":"BillingContactFields"},"typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"BillingContact"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"name"}},{"kind":"Field","name":{"kind":"Name","value":"emails"}},{"kind":"Field","name":{"kind":"Name","value":"address"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"line1"}},{"kind":"Field","name":{"kind":"Name","value":"line2"}},{"kind":"Field","name":{"kind":"Name","value":"city"}},{"kind":"Field","name":{"kind":"Name","value":"state"}},{"kind":"Field","name":{"kind":"Name","value":"postalCode"}},{"kind":"Field","name":{"kind":"Name","value":"country"}}]}}]}}]} as unknown as DocumentNode<TenantBillingContactQuery, TenantBillingContactQueryVariables>;
export const SetBillingContactDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"mutation","name":{"kind":"Name","value":"SetBillingContact"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"tenant"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"String"}}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"name"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"String"}}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"emails"}},"type":{"kind":"NonNullType","type":{"kind":"ListType","type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"String"}}}}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"address"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"BillingAddressInput"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"setBillingContact"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"tenant"},"value":{"kind":"Variable","name":{"kind":"Name","value":"tenant"}}},{"kind":"Argument","name":{"kind":"Name","value":"name"},"value":{"kind":"Variable","name":{"kind":"Name","value":"name"}}},{"kind":"Argument","name":{"kind":"Name","value":"emails"},"value":{"kind":"Variable","name":{"kind":"Name","value":"emails"}}},{"kind":"Argument","name":{"kind":"Name","value":"address"},"value":{"kind":"Variable","name":{"kind":"Name","value":"address"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"contact"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"FragmentSpread","name":{"kind":"Name","value":"BillingContactFields"}}]}}]}}]}},{"kind":"FragmentDefinition","name":{"kind":"Name","value":"BillingContactFields"},"typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"BillingContact"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"name"}},{"kind":"Field","name":{"kind":"Name","value":"emails"}},{"kind":"Field","name":{"kind":"Name","value":"address"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"line1"}},{"kind":"Field","name":{"kind":"Name","value":"line2"}},{"kind":"Field","name":{"kind":"Name","value":"city"}},{"kind":"Field","name":{"kind":"Name","value":"state"}},{"kind":"Field","name":{"kind":"Name","value":"postalCode"}},{"kind":"Field","name":{"kind":"Name","value":"country"}}]}}]}}]} as unknown as DocumentNode<SetBillingContactMutation, SetBillingContactMutationVariables>;
export const BillingAlertConfigDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"BillingAlertConfig"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"tenant"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"String"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"alertConfigs"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"filter"},"value":{"kind":"ObjectValue","fields":[{"kind":"ObjectField","name":{"kind":"Name","value":"catalogPrefixOrName"},"value":{"kind":"ObjectValue","fields":[{"kind":"ObjectField","name":{"kind":"Name","value":"in"},"value":{"kind":"ListValue","values":[{"kind":"Variable","name":{"kind":"Name","value":"tenant"}}]}}]}}]}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"edges"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"node"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"config"}}]}}]}}]}}]}}]} as unknown as DocumentNode<BillingAlertConfigQuery, BillingAlertConfigQueryVariables>;
export const BillingAlertActiveDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"BillingAlertActive"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"name"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"String"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"alerts"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"by"},"value":{"kind":"ObjectValue","fields":[{"kind":"ObjectField","name":{"kind":"Name","value":"prefix"},"value":{"kind":"Variable","name":{"kind":"Name","value":"name"}}},{"kind":"ObjectField","name":{"kind":"Name","value":"active"},"value":{"kind":"BooleanValue","value":true}}]}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"edges"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"node"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"alertType"}},{"kind":"Field","name":{"kind":"Name","value":"arguments"}},{"kind":"Field","name":{"kind":"Name","value":"firedAt"}}]}}]}}]}}]}}]} as unknown as DocumentNode<BillingAlertActiveQuery, BillingAlertActiveQueryVariables>;
export const TaskUsageSpecsDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"TaskUsageSpecs"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"prefix"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"Prefix"}}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"after"}},"type":{"kind":"NamedType","name":{"kind":"Name","value":"String"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"liveSpecs"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"by"},"value":{"kind":"ObjectValue","fields":[{"kind":"ObjectField","name":{"kind":"Name","value":"prefix"},"value":{"kind":"Variable","name":{"kind":"Name","value":"prefix"}}}]}},{"kind":"Argument","name":{"kind":"Name","value":"first"},"value":{"kind":"IntValue","value":"500"}},{"kind":"Argument","name":{"kind":"Name","value":"after"},"value":{"kind":"Variable","name":{"kind":"Name","value":"after"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"edges"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"node"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"catalogName"}},{"kind":"Field","name":{"kind":"Name","value":"liveSpec"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"catalogType"}},{"kind":"Field","name":{"kind":"Name","value":"isDisabled"}},{"kind":"Field","name":{"kind":"Name","value":"readsFrom"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"first"},"value":{"kind":"IntValue","value":"1"}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"edges"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"cursor"}}]}}]}}]}}]}}]}},{"kind":"Field","name":{"kind":"Name","value":"pageInfo"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"hasNextPage"}},{"kind":"Field","name":{"kind":"Name","value":"endCursor"}}]}}]}}]}}]} as unknown as DocumentNode<TaskUsageSpecsQuery, TaskUsageSpecsQueryVariables>;
export const TaskUsageModelsDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"TaskUsageModels"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"names"}},"type":{"kind":"NonNullType","type":{"kind":"ListType","type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"Name"}}}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"liveSpecs"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"by"},"value":{"kind":"ObjectValue","fields":[{"kind":"ObjectField","name":{"kind":"Name","value":"names"},"value":{"kind":"Variable","name":{"kind":"Name","value":"names"}}}]}},{"kind":"Argument","name":{"kind":"Name","value":"first"},"value":{"kind":"IntValue","value":"100"}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"edges"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"node"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"catalogName"}},{"kind":"Field","name":{"kind":"Name","value":"liveSpec"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"model"}}]}}]}}]}}]}}]}}]} as unknown as DocumentNode<TaskUsageModelsQuery, TaskUsageModelsQueryVariables>;
export const TaskUsageInvoicesDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"TaskUsageInvoices"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"tenant"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"String"}}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"filter"}},"type":{"kind":"NamedType","name":{"kind":"Name","value":"InvoiceFilter"}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"after"}},"type":{"kind":"NamedType","name":{"kind":"Name","value":"String"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"tenant"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"name"},"value":{"kind":"Variable","name":{"kind":"Name","value":"tenant"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"billing"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"invoices"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"filter"},"value":{"kind":"Variable","name":{"kind":"Name","value":"filter"}}},{"kind":"Argument","name":{"kind":"Name","value":"first"},"value":{"kind":"IntValue","value":"50"}},{"kind":"Argument","name":{"kind":"Name","value":"after"},"value":{"kind":"Variable","name":{"kind":"Name","value":"after"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"edges"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"node"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"dateStart"}},{"kind":"Field","name":{"kind":"Name","value":"invoiceType"}},{"kind":"Field","name":{"kind":"Name","value":"lineItems"}},{"kind":"Field","name":{"kind":"Name","value":"extra"}}]}}]}},{"kind":"Field","name":{"kind":"Name","value":"pageInfo"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"hasNextPage"}},{"kind":"Field","name":{"kind":"Name","value":"endCursor"}}]}}]}}]}}]}}]}}]} as unknown as DocumentNode<TaskUsageInvoicesQuery, TaskUsageInvoicesQueryVariables>;
export const CatalogStatsDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"CatalogStats"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"by"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"CatalogStatsBy"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"catalogStats"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"by"},"value":{"kind":"Variable","name":{"kind":"Name","value":"by"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"edges"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"node"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"catalogName"}},{"kind":"Field","name":{"kind":"Name","value":"grain"}},{"kind":"Field","name":{"kind":"Name","value":"timestamp"}},{"kind":"Field","name":{"kind":"Name","value":"statsSummary"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"readByMe"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"docsTotal"}},{"kind":"Field","name":{"kind":"Name","value":"bytesTotal"}}]}},{"kind":"Field","name":{"kind":"Name","value":"writtenByMe"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"docsTotal"}},{"kind":"Field","name":{"kind":"Name","value":"bytesTotal"}}]}},{"kind":"Field","name":{"kind":"Name","value":"readFromMe"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"docsTotal"}},{"kind":"Field","name":{"kind":"Name","value":"bytesTotal"}}]}},{"kind":"Field","name":{"kind":"Name","value":"writtenToMe"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"docsTotal"}},{"kind":"Field","name":{"kind":"Name","value":"bytesTotal"}}]}}]}}]}}]}}]}}]}}]} as unknown as DocumentNode<CatalogStatsQuery, CatalogStatsQueryVariables>;
export const ConnectorsGridDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"ConnectorsGrid"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"filter"}},"type":{"kind":"NamedType","name":{"kind":"Name","value":"ConnectorsFilter"}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"after"}},"type":{"kind":"NamedType","name":{"kind":"Name","value":"String"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"connectors"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"first"},"value":{"kind":"IntValue","value":"500"}},{"kind":"Argument","name":{"kind":"Name","value":"after"},"value":{"kind":"Variable","name":{"kind":"Name","value":"after"}}},{"kind":"Argument","name":{"kind":"Name","value":"filter"},"value":{"kind":"Variable","name":{"kind":"Name","value":"filter"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"edges"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"cursor"}},{"kind":"Field","name":{"kind":"Name","value":"node"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"imageName"}},{"kind":"Field","name":{"kind":"Name","value":"logoUrl"}},{"kind":"Field","name":{"kind":"Name","value":"title"}},{"kind":"Field","name":{"kind":"Name","value":"recommended"}},{"kind":"Field","name":{"kind":"Name","value":"detail"}},{"kind":"Field","name":{"kind":"Name","value":"defaultSpec"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"imageTag"}},{"kind":"Field","name":{"kind":"Name","value":"documentationUrl"}},{"kind":"Field","name":{"kind":"Name","value":"protocol"}}]}}]}}]}},{"kind":"Field","name":{"kind":"Name","value":"pageInfo"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"hasNextPage"}},{"kind":"Field","name":{"kind":"Name","value":"endCursor"}}]}}]}}]}}]} as unknown as DocumentNode<ConnectorsGridQuery, ConnectorsGridQueryVariables>;
export const ConnectorTagDataDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"ConnectorTagData"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"imageName"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"String"}}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"fullImageName"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"String"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"connector"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"imageName"},"value":{"kind":"Variable","name":{"kind":"Name","value":"imageName"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"imageName"}},{"kind":"Field","name":{"kind":"Name","value":"logoUrl"}},{"kind":"Field","name":{"kind":"Name","value":"title"}}]}},{"kind":"Field","name":{"kind":"Name","value":"connectorSpec"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"fullImageName"},"value":{"kind":"Variable","name":{"kind":"Name","value":"fullImageName"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"imageTag"}},{"kind":"Field","name":{"kind":"Name","value":"defaultCaptureInterval"}},{"kind":"Field","name":{"kind":"Name","value":"disableBackfill"}},{"kind":"Field","name":{"kind":"Name","value":"documentationUrl"}},{"kind":"Field","name":{"kind":"Name","value":"endpointSpecSchema"}},{"kind":"Field","name":{"kind":"Name","value":"resourceSpecSchema"}},{"kind":"Field","name":{"kind":"Name","value":"protocol"}}]}}]}}]} as unknown as DocumentNode<ConnectorTagDataQuery, ConnectorTagDataQueryVariables>;
export const DataPlanesDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"DataPlanes"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"filter"}},"type":{"kind":"NamedType","name":{"kind":"Name","value":"DataPlanesFilter"}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"first"}},"type":{"kind":"NamedType","name":{"kind":"Name","value":"Int"}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"after"}},"type":{"kind":"NamedType","name":{"kind":"Name","value":"String"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"dataPlanes"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"filter"},"value":{"kind":"Variable","name":{"kind":"Name","value":"filter"}}},{"kind":"Argument","name":{"kind":"Name","value":"first"},"value":{"kind":"Variable","name":{"kind":"Name","value":"first"}}},{"kind":"Argument","name":{"kind":"Name","value":"after"},"value":{"kind":"Variable","name":{"kind":"Name","value":"after"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"edges"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"node"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"name"}},{"kind":"Field","name":{"kind":"Name","value":"cloudProvider"}},{"kind":"Field","name":{"kind":"Name","value":"region"}},{"kind":"Field","name":{"kind":"Name","value":"isPublic"}},{"kind":"Field","name":{"kind":"Name","value":"closed"}},{"kind":"Field","name":{"kind":"Name","value":"fqdn"}},{"kind":"Field","name":{"kind":"Name","value":"cidrBlocks"}},{"kind":"Field","name":{"kind":"Name","value":"awsIamUserArn"}},{"kind":"Field","name":{"kind":"Name","value":"gcpServiceAccountEmail"}},{"kind":"Field","name":{"kind":"Name","value":"azureApplicationClientId"}},{"kind":"Field","name":{"kind":"Name","value":"azureApplicationName"}}]}}]}},{"kind":"Field","name":{"kind":"Name","value":"pageInfo"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"FragmentSpread","name":{"kind":"Name","value":"PageInfoFields"}}]}}]}}]}},{"kind":"FragmentDefinition","name":{"kind":"Name","value":"PageInfoFields"},"typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"PageInfo"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"hasNextPage"}},{"kind":"Field","name":{"kind":"Name","value":"hasPreviousPage"}},{"kind":"Field","name":{"kind":"Name","value":"startCursor"}},{"kind":"Field","name":{"kind":"Name","value":"endCursor"}}]}}]} as unknown as DocumentNode<DataPlanesQuery, DataPlanesQueryVariables>;
export const InviteLinksDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"InviteLinks"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"first"}},"type":{"kind":"NamedType","name":{"kind":"Name","value":"Int"}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"after"}},"type":{"kind":"NamedType","name":{"kind":"Name","value":"String"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"inviteLinks"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"first"},"value":{"kind":"Variable","name":{"kind":"Name","value":"first"}}},{"kind":"Argument","name":{"kind":"Name","value":"after"},"value":{"kind":"Variable","name":{"kind":"Name","value":"after"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"edges"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"node"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"token"}},{"kind":"Field","name":{"kind":"Name","value":"ssoProviderId"}},{"kind":"Field","name":{"kind":"Name","value":"catalogPrefix"}},{"kind":"Field","name":{"kind":"Name","value":"capability"}},{"kind":"Field","name":{"kind":"Name","value":"singleUse"}},{"kind":"Field","name":{"kind":"Name","value":"detail"}},{"kind":"Field","name":{"kind":"Name","value":"createdAt"}}]}},{"kind":"Field","name":{"kind":"Name","value":"cursor"}}]}},{"kind":"Field","name":{"kind":"Name","value":"pageInfo"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"FragmentSpread","name":{"kind":"Name","value":"PageInfoFields"}}]}}]}}]}},{"kind":"FragmentDefinition","name":{"kind":"Name","value":"PageInfoFields"},"typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"PageInfo"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"hasNextPage"}},{"kind":"Field","name":{"kind":"Name","value":"hasPreviousPage"}},{"kind":"Field","name":{"kind":"Name","value":"startCursor"}},{"kind":"Field","name":{"kind":"Name","value":"endCursor"}}]}}]} as unknown as DocumentNode<InviteLinksQuery, InviteLinksQueryVariables>;
export const CreateInviteLinkDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"mutation","name":{"kind":"Name","value":"CreateInviteLink"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"catalogPrefix"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"Prefix"}}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"capability"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"Capability"}}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"singleUse"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"Boolean"}}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"detail"}},"type":{"kind":"NamedType","name":{"kind":"Name","value":"String"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"createInviteLink"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"catalogPrefix"},"value":{"kind":"Variable","name":{"kind":"Name","value":"catalogPrefix"}}},{"kind":"Argument","name":{"kind":"Name","value":"capability"},"value":{"kind":"Variable","name":{"kind":"Name","value":"capability"}}},{"kind":"Argument","name":{"kind":"Name","value":"singleUse"},"value":{"kind":"Variable","name":{"kind":"Name","value":"singleUse"}}},{"kind":"Argument","name":{"kind":"Name","value":"detail"},"value":{"kind":"Variable","name":{"kind":"Name","value":"detail"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"token"}},{"kind":"Field","name":{"kind":"Name","value":"catalogPrefix"}},{"kind":"Field","name":{"kind":"Name","value":"capability"}},{"kind":"Field","name":{"kind":"Name","value":"singleUse"}},{"kind":"Field","name":{"kind":"Name","value":"detail"}},{"kind":"Field","name":{"kind":"Name","value":"createdAt"}}]}}]}}]} as unknown as DocumentNode<CreateInviteLinkMutation, CreateInviteLinkMutationVariables>;
export const DeleteInviteLinkDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"mutation","name":{"kind":"Name","value":"DeleteInviteLink"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"token"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"UUID"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"deleteInviteLink"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"token"},"value":{"kind":"Variable","name":{"kind":"Name","value":"token"}}}]}]}}]} as unknown as DocumentNode<DeleteInviteLinkMutation, DeleteInviteLinkMutationVariables>;
export const RedeemInviteLinkDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"mutation","name":{"kind":"Name","value":"RedeemInviteLink"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"token"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"UUID"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"redeemInviteLink"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"token"},"value":{"kind":"Variable","name":{"kind":"Name","value":"token"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"capability"}},{"kind":"Field","name":{"kind":"Name","value":"catalogPrefix"}}]}}]}}]} as unknown as DocumentNode<RedeemInviteLinkMutation, RedeemInviteLinkMutationVariables>;
export const LegalTermsDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"LegalTerms"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"type"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"LegalTermsType"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"legalTerms"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"type"},"value":{"kind":"Variable","name":{"kind":"Name","value":"type"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"text"}},{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"version"}}]}}]}}]} as unknown as DocumentNode<LegalTermsQuery, LegalTermsQueryVariables>;
export const LegalAcceptDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"mutation","name":{"kind":"Name","value":"LegalAccept"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"tenant"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"String"}}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"termsId"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"Id"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"legalAccept"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"tenant"},"value":{"kind":"Variable","name":{"kind":"Name","value":"tenant"}}},{"kind":"Argument","name":{"kind":"Name","value":"termsId"},"value":{"kind":"Variable","name":{"kind":"Name","value":"termsId"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}}]}}]}}]} as unknown as DocumentNode<LegalAcceptMutation, LegalAcceptMutationVariables>;
export const LegalCheckDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"LegalCheck"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"tenant"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"String"}}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"type"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"LegalTermsType"}}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"version"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"LegalConsentVersion"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"legalCheck"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"tenant"},"value":{"kind":"Variable","name":{"kind":"Name","value":"tenant"}}},{"kind":"Argument","name":{"kind":"Name","value":"type"},"value":{"kind":"Variable","name":{"kind":"Name","value":"type"}}},{"kind":"Argument","name":{"kind":"Name","value":"version"},"value":{"kind":"Variable","name":{"kind":"Name","value":"version"}}}]}]}}]} as unknown as DocumentNode<LegalCheckQuery, LegalCheckQueryVariables>;
export const LiveSpecsQueryDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"LiveSpecsQuery"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"prefix"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"Prefix"}}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"after"}},"type":{"kind":"NamedType","name":{"kind":"Name","value":"String"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"liveSpecs"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"by"},"value":{"kind":"ObjectValue","fields":[{"kind":"ObjectField","name":{"kind":"Name","value":"prefix"},"value":{"kind":"Variable","name":{"kind":"Name","value":"prefix"}}}]}},{"kind":"Argument","name":{"kind":"Name","value":"first"},"value":{"kind":"IntValue","value":"100"}},{"kind":"Argument","name":{"kind":"Name","value":"after"},"value":{"kind":"Variable","name":{"kind":"Name","value":"after"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"edges"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"cursor"}},{"kind":"Field","name":{"kind":"Name","value":"node"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"catalogName"}},{"kind":"Field","name":{"kind":"Name","value":"liveSpec"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"catalogType"}}]}}]}}]}},{"kind":"Field","name":{"kind":"Name","value":"pageInfo"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"hasNextPage"}},{"kind":"Field","name":{"kind":"Name","value":"endCursor"}}]}}]}}]}}]} as unknown as DocumentNode<LiveSpecsQueryQuery, LiveSpecsQueryQueryVariables>;
export const DataPlanePrivateLinksDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"DataPlanePrivateLinks"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"tenant"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"String"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"dataPlanes"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"filter"},"value":{"kind":"ObjectValue","fields":[{"kind":"ObjectField","name":{"kind":"Name","value":"tenant"},"value":{"kind":"ObjectValue","fields":[{"kind":"ObjectField","name":{"kind":"Name","value":"eq"},"value":{"kind":"Variable","name":{"kind":"Name","value":"tenant"}}}]}},{"kind":"ObjectField","name":{"kind":"Name","value":"public"},"value":{"kind":"ObjectValue","fields":[{"kind":"ObjectField","name":{"kind":"Name","value":"eq"},"value":{"kind":"BooleanValue","value":false}}]}}]}},{"kind":"Argument","name":{"kind":"Name","value":"first"},"value":{"kind":"IntValue","value":"100"}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"edges"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"node"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"name"}},{"kind":"Field","name":{"kind":"Name","value":"cloudProvider"}},{"kind":"Field","name":{"kind":"Name","value":"region"}},{"kind":"Field","name":{"kind":"Name","value":"fqdn"}},{"kind":"Field","name":{"kind":"Name","value":"cidrBlocks"}},{"kind":"Field","name":{"kind":"Name","value":"privateLinks"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"FragmentSpread","name":{"kind":"Name","value":"PrivateLinkFields"}}]}}]}}]}}]}}]}},{"kind":"FragmentDefinition","name":{"kind":"Name","value":"PrivateLinkFields"},"typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"PrivateLink"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"detail"}},{"kind":"Field","name":{"kind":"Name","value":"createdAt"}},{"kind":"Field","name":{"kind":"Name","value":"observedAt"}},{"kind":"Field","name":{"kind":"Name","value":"status"}},{"kind":"Field","name":{"kind":"Name","value":"error"}},{"kind":"Field","name":{"kind":"Name","value":"details"}},{"kind":"Field","name":{"kind":"Name","value":"config"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"__typename"}},{"kind":"InlineFragment","typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"AWSPrivateLink"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"serviceName"}},{"kind":"Field","name":{"kind":"Name","value":"region"}},{"kind":"Field","name":{"kind":"Name","value":"serviceRegion"}},{"kind":"Field","name":{"kind":"Name","value":"azIds"}}]}},{"kind":"InlineFragment","typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"AzurePrivateLink"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"serviceName"}},{"kind":"Field","name":{"kind":"Name","value":"location"}},{"kind":"Field","name":{"kind":"Name","value":"resourceType"}},{"kind":"Field","name":{"kind":"Name","value":"dnsName"}}]}},{"kind":"InlineFragment","typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"GCPPrivateServiceConnect"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"serviceAttachment"}},{"kind":"Field","name":{"kind":"Name","value":"region"}},{"kind":"Field","name":{"kind":"Name","value":"dnsZoneName"}},{"kind":"Field","name":{"kind":"Name","value":"dnsRecordNames"}},{"kind":"Field","name":{"kind":"Name","value":"allPorts"}}]}}]}}]}}]} as unknown as DocumentNode<DataPlanePrivateLinksQuery, DataPlanePrivateLinksQueryVariables>;
export const AddDataPlanePrivateLinkDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"mutation","name":{"kind":"Name","value":"AddDataPlanePrivateLink"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"dataPlaneName"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"String"}}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"config"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"PrivateLinkConfigInput"}}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"detail"}},"type":{"kind":"NamedType","name":{"kind":"Name","value":"String"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"addDataPlanePrivateLink"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"dataPlaneName"},"value":{"kind":"Variable","name":{"kind":"Name","value":"dataPlaneName"}}},{"kind":"Argument","name":{"kind":"Name","value":"config"},"value":{"kind":"Variable","name":{"kind":"Name","value":"config"}}},{"kind":"Argument","name":{"kind":"Name","value":"detail"},"value":{"kind":"Variable","name":{"kind":"Name","value":"detail"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}}]}}]}}]} as unknown as DocumentNode<AddDataPlanePrivateLinkMutation, AddDataPlanePrivateLinkMutationVariables>;
export const UpdateDataPlanePrivateLinkDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"mutation","name":{"kind":"Name","value":"UpdateDataPlanePrivateLink"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"id"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"Id"}}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"config"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"PrivateLinkConfigInput"}}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"detail"}},"type":{"kind":"NamedType","name":{"kind":"Name","value":"String"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"updateDataPlanePrivateLink"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"id"},"value":{"kind":"Variable","name":{"kind":"Name","value":"id"}}},{"kind":"Argument","name":{"kind":"Name","value":"config"},"value":{"kind":"Variable","name":{"kind":"Name","value":"config"}}},{"kind":"Argument","name":{"kind":"Name","value":"detail"},"value":{"kind":"Variable","name":{"kind":"Name","value":"detail"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"FragmentSpread","name":{"kind":"Name","value":"PrivateLinkFields"}}]}}]}},{"kind":"FragmentDefinition","name":{"kind":"Name","value":"PrivateLinkFields"},"typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"PrivateLink"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"detail"}},{"kind":"Field","name":{"kind":"Name","value":"createdAt"}},{"kind":"Field","name":{"kind":"Name","value":"observedAt"}},{"kind":"Field","name":{"kind":"Name","value":"status"}},{"kind":"Field","name":{"kind":"Name","value":"error"}},{"kind":"Field","name":{"kind":"Name","value":"details"}},{"kind":"Field","name":{"kind":"Name","value":"config"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"__typename"}},{"kind":"InlineFragment","typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"AWSPrivateLink"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"serviceName"}},{"kind":"Field","name":{"kind":"Name","value":"region"}},{"kind":"Field","name":{"kind":"Name","value":"serviceRegion"}},{"kind":"Field","name":{"kind":"Name","value":"azIds"}}]}},{"kind":"InlineFragment","typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"AzurePrivateLink"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"serviceName"}},{"kind":"Field","name":{"kind":"Name","value":"location"}},{"kind":"Field","name":{"kind":"Name","value":"resourceType"}},{"kind":"Field","name":{"kind":"Name","value":"dnsName"}}]}},{"kind":"InlineFragment","typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"GCPPrivateServiceConnect"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"serviceAttachment"}},{"kind":"Field","name":{"kind":"Name","value":"region"}},{"kind":"Field","name":{"kind":"Name","value":"dnsZoneName"}},{"kind":"Field","name":{"kind":"Name","value":"dnsRecordNames"}},{"kind":"Field","name":{"kind":"Name","value":"allPorts"}}]}}]}}]}}]} as unknown as DocumentNode<UpdateDataPlanePrivateLinkMutation, UpdateDataPlanePrivateLinkMutationVariables>;
export const RemoveDataPlanePrivateLinkDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"mutation","name":{"kind":"Name","value":"RemoveDataPlanePrivateLink"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"id"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"Id"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"removeDataPlanePrivateLink"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"id"},"value":{"kind":"Variable","name":{"kind":"Name","value":"id"}}}]}]}}]} as unknown as DocumentNode<RemoveDataPlanePrivateLinkMutation, RemoveDataPlanePrivateLinkMutationVariables>;
export const PublicDataPlanesDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"PublicDataPlanes"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"first"}},"type":{"kind":"NamedType","name":{"kind":"Name","value":"Int"}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"after"}},"type":{"kind":"NamedType","name":{"kind":"Name","value":"String"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"publicDataPlanes"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"first"},"value":{"kind":"Variable","name":{"kind":"Name","value":"first"}}},{"kind":"Argument","name":{"kind":"Name","value":"after"},"value":{"kind":"Variable","name":{"kind":"Name","value":"after"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"edges"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"node"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"name"}},{"kind":"Field","name":{"kind":"Name","value":"cloudProvider"}},{"kind":"Field","name":{"kind":"Name","value":"region"}}]}}]}},{"kind":"Field","name":{"kind":"Name","value":"pageInfo"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"FragmentSpread","name":{"kind":"Name","value":"PageInfoFields"}}]}}]}}]}},{"kind":"FragmentDefinition","name":{"kind":"Name","value":"PageInfoFields"},"typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"PageInfo"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"hasNextPage"}},{"kind":"Field","name":{"kind":"Name","value":"hasPreviousPage"}},{"kind":"Field","name":{"kind":"Name","value":"startCursor"}},{"kind":"Field","name":{"kind":"Name","value":"endCursor"}}]}}]} as unknown as DocumentNode<PublicDataPlanesQuery, PublicDataPlanesQueryVariables>;
export const RefreshTokensDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"RefreshTokens"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"first"}},"type":{"kind":"NamedType","name":{"kind":"Name","value":"Int"}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"after"}},"type":{"kind":"NamedType","name":{"kind":"Name","value":"String"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"refreshTokens"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"first"},"value":{"kind":"Variable","name":{"kind":"Name","value":"first"}}},{"kind":"Argument","name":{"kind":"Name","value":"after"},"value":{"kind":"Variable","name":{"kind":"Name","value":"after"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"edges"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"node"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"detail"}},{"kind":"Field","name":{"kind":"Name","value":"createdAt"}},{"kind":"Field","name":{"kind":"Name","value":"uses"}},{"kind":"Field","name":{"kind":"Name","value":"expired"}}]}},{"kind":"Field","name":{"kind":"Name","value":"cursor"}}]}},{"kind":"Field","name":{"kind":"Name","value":"pageInfo"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"FragmentSpread","name":{"kind":"Name","value":"PageInfoFields"}}]}}]}}]}},{"kind":"FragmentDefinition","name":{"kind":"Name","value":"PageInfoFields"},"typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"PageInfo"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"hasNextPage"}},{"kind":"Field","name":{"kind":"Name","value":"hasPreviousPage"}},{"kind":"Field","name":{"kind":"Name","value":"startCursor"}},{"kind":"Field","name":{"kind":"Name","value":"endCursor"}}]}}]} as unknown as DocumentNode<RefreshTokensQuery, RefreshTokensQueryVariables>;
export const CreateRefreshTokenDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"mutation","name":{"kind":"Name","value":"CreateRefreshToken"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"detail"}},"type":{"kind":"NamedType","name":{"kind":"Name","value":"String"}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"multiUse"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"Boolean"}}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"validFor"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"String"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"createRefreshToken"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"detail"},"value":{"kind":"Variable","name":{"kind":"Name","value":"detail"}}},{"kind":"Argument","name":{"kind":"Name","value":"multiUse"},"value":{"kind":"Variable","name":{"kind":"Name","value":"multiUse"}}},{"kind":"Argument","name":{"kind":"Name","value":"validFor"},"value":{"kind":"Variable","name":{"kind":"Name","value":"validFor"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"secret"}}]}}]}}]} as unknown as DocumentNode<CreateRefreshTokenMutation, CreateRefreshTokenMutationVariables>;
export const RevokeRefreshTokenDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"mutation","name":{"kind":"Name","value":"RevokeRefreshToken"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"id"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"Id"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"revokeRefreshToken"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"id"},"value":{"kind":"Variable","name":{"kind":"Name","value":"id"}}}]}]}}]} as unknown as DocumentNode<RevokeRefreshTokenMutation, RevokeRefreshTokenMutationVariables>;
export const CreateStorageMappingDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"mutation","name":{"kind":"Name","value":"CreateStorageMapping"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"catalogPrefix"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"Prefix"}}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"spec"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"JSON"}}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"detail"}},"type":{"kind":"NamedType","name":{"kind":"Name","value":"String"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"createStorageMapping"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"catalogPrefix"},"value":{"kind":"Variable","name":{"kind":"Name","value":"catalogPrefix"}}},{"kind":"Argument","name":{"kind":"Name","value":"spec"},"value":{"kind":"Variable","name":{"kind":"Name","value":"spec"}}},{"kind":"Argument","name":{"kind":"Name","value":"detail"},"value":{"kind":"Variable","name":{"kind":"Name","value":"detail"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"catalogPrefix"}}]}}]}}]} as unknown as DocumentNode<CreateStorageMappingMutation, CreateStorageMappingMutationVariables>;
export const UpdateStorageMappingDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"mutation","name":{"kind":"Name","value":"UpdateStorageMapping"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"catalogPrefix"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"Prefix"}}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"spec"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"JSON"}}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"detail"}},"type":{"kind":"NamedType","name":{"kind":"Name","value":"String"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"updateStorageMapping"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"catalogPrefix"},"value":{"kind":"Variable","name":{"kind":"Name","value":"catalogPrefix"}}},{"kind":"Argument","name":{"kind":"Name","value":"spec"},"value":{"kind":"Variable","name":{"kind":"Name","value":"spec"}}},{"kind":"Argument","name":{"kind":"Name","value":"detail"},"value":{"kind":"Variable","name":{"kind":"Name","value":"detail"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"catalogPrefix"}},{"kind":"Field","name":{"kind":"Name","value":"republish"}}]}}]}}]} as unknown as DocumentNode<UpdateStorageMappingMutation, UpdateStorageMappingMutationVariables>;
export const TestConnectionHealthDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"mutation","name":{"kind":"Name","value":"TestConnectionHealth"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"catalogPrefix"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"Prefix"}}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"spec"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"JSON"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"testConnectionHealth"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"catalogPrefix"},"value":{"kind":"Variable","name":{"kind":"Name","value":"catalogPrefix"}}},{"kind":"Argument","name":{"kind":"Name","value":"spec"},"value":{"kind":"Variable","name":{"kind":"Name","value":"spec"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"results"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"fragmentStore"}},{"kind":"Field","name":{"kind":"Name","value":"dataPlaneName"}},{"kind":"Field","name":{"kind":"Name","value":"error"}}]}}]}}]}}]} as unknown as DocumentNode<TestConnectionHealthMutation, TestConnectionHealthMutationVariables>;
export const StorageMappingQueryDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"StorageMappingQuery"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"prefix"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"String"}}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"after"}},"type":{"kind":"NamedType","name":{"kind":"Name","value":"String"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"storageMappings"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"filter"},"value":{"kind":"ObjectValue","fields":[{"kind":"ObjectField","name":{"kind":"Name","value":"catalogPrefix"},"value":{"kind":"ObjectValue","fields":[{"kind":"ObjectField","name":{"kind":"Name","value":"startsWith"},"value":{"kind":"Variable","name":{"kind":"Name","value":"prefix"}}}]}}]}},{"kind":"Argument","name":{"kind":"Name","value":"after"},"value":{"kind":"Variable","name":{"kind":"Name","value":"after"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"edges"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"cursor"}},{"kind":"Field","name":{"kind":"Name","value":"node"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"catalogPrefix"}},{"kind":"Field","name":{"kind":"Name","value":"spec"}}]}}]}},{"kind":"Field","name":{"kind":"Name","value":"pageInfo"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"FragmentSpread","name":{"kind":"Name","value":"PageInfoFields"}}]}}]}}]}},{"kind":"FragmentDefinition","name":{"kind":"Name","value":"PageInfoFields"},"typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"PageInfo"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"hasNextPage"}},{"kind":"Field","name":{"kind":"Name","value":"hasPreviousPage"}},{"kind":"Field","name":{"kind":"Name","value":"startCursor"}},{"kind":"Field","name":{"kind":"Name","value":"endCursor"}}]}}]} as unknown as DocumentNode<StorageMappingQueryQuery, StorageMappingQueryQueryVariables>;
export const StorageMappingsTableDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"StorageMappingsTable"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"prefix"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"String"}}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"first"}},"type":{"kind":"NamedType","name":{"kind":"Name","value":"Int"}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"after"}},"type":{"kind":"NamedType","name":{"kind":"Name","value":"String"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"storageMappings"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"filter"},"value":{"kind":"ObjectValue","fields":[{"kind":"ObjectField","name":{"kind":"Name","value":"catalogPrefix"},"value":{"kind":"ObjectValue","fields":[{"kind":"ObjectField","name":{"kind":"Name","value":"startsWith"},"value":{"kind":"Variable","name":{"kind":"Name","value":"prefix"}}}]}}]}},{"kind":"Argument","name":{"kind":"Name","value":"first"},"value":{"kind":"Variable","name":{"kind":"Name","value":"first"}}},{"kind":"Argument","name":{"kind":"Name","value":"after"},"value":{"kind":"Variable","name":{"kind":"Name","value":"after"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"edges"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"cursor"}},{"kind":"Field","name":{"kind":"Name","value":"node"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"catalogPrefix"}},{"kind":"Field","name":{"kind":"Name","value":"spec"}}]}}]}},{"kind":"Field","name":{"kind":"Name","value":"pageInfo"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"FragmentSpread","name":{"kind":"Name","value":"PageInfoFields"}}]}}]}}]}},{"kind":"FragmentDefinition","name":{"kind":"Name","value":"PageInfoFields"},"typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"PageInfo"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"hasNextPage"}},{"kind":"Field","name":{"kind":"Name","value":"hasPreviousPage"}},{"kind":"Field","name":{"kind":"Name","value":"startCursor"}},{"kind":"Field","name":{"kind":"Name","value":"endCursor"}}]}}]} as unknown as DocumentNode<StorageMappingsTableQuery, StorageMappingsTableQueryVariables>;
export const TenantCreateDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"mutation","name":{"kind":"Name","value":"TenantCreate"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"name"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"String"}}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"dataPlane"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"String"}}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"submittingUserAgreesToTermsId"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"Id"}}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"survey"}},"type":{"kind":"NamedType","name":{"kind":"Name","value":"JSON"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"tenantCreate"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"name"},"value":{"kind":"Variable","name":{"kind":"Name","value":"name"}}},{"kind":"Argument","name":{"kind":"Name","value":"dataPlane"},"value":{"kind":"Variable","name":{"kind":"Name","value":"dataPlane"}}},{"kind":"Argument","name":{"kind":"Name","value":"submittingUserAgreesToTermsId"},"value":{"kind":"Variable","name":{"kind":"Name","value":"submittingUserAgreesToTermsId"}}},{"kind":"Argument","name":{"kind":"Name","value":"survey"},"value":{"kind":"Variable","name":{"kind":"Name","value":"survey"}}}]}]}}]} as unknown as DocumentNode<TenantCreateMutation, TenantCreateMutationVariables>;
export const AlertingOverviewQueryDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"AlertingOverviewQuery"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"prefix"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"String"}}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"active"}},"type":{"kind":"NamedType","name":{"kind":"Name","value":"Boolean"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"alerts"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"by"},"value":{"kind":"ObjectValue","fields":[{"kind":"ObjectField","name":{"kind":"Name","value":"prefix"},"value":{"kind":"Variable","name":{"kind":"Name","value":"prefix"}}},{"kind":"ObjectField","name":{"kind":"Name","value":"active"},"value":{"kind":"Variable","name":{"kind":"Name","value":"active"}}}]}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"edges"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"node"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"alertType"}},{"kind":"Field","name":{"kind":"Name","value":"firedAt"}},{"kind":"Field","name":{"kind":"Name","value":"catalogName"}},{"kind":"Field","alias":{"kind":"Name","value":"alertDetails"},"name":{"kind":"Name","value":"arguments"}},{"kind":"Field","name":{"kind":"Name","value":"resolvedAt"}}]}}]}}]}}]}}]} as unknown as DocumentNode<AlertingOverviewQueryQuery, AlertingOverviewQueryQueryVariables>;
export const ActiveAlertCountDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"ActiveAlertCount"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"catalogName"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"Name"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"liveSpecs"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"by"},"value":{"kind":"ObjectValue","fields":[{"kind":"ObjectField","name":{"kind":"Name","value":"names"},"value":{"kind":"ListValue","values":[{"kind":"Variable","name":{"kind":"Name","value":"catalogName"}}]}}]}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"edges"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"cursor"}},{"kind":"Field","name":{"kind":"Name","value":"node"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"activeAlerts"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"alertType"}}]}}]}}]}}]}}]}}]} as unknown as DocumentNode<ActiveAlertCountQuery, ActiveAlertCountQueryVariables>;
export const ActiveAlertsQueryDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"ActiveAlertsQuery"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"catalogName"}},"type":{"kind":"ListType","type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"Name"}}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"liveSpecs"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"by"},"value":{"kind":"ObjectValue","fields":[{"kind":"ObjectField","name":{"kind":"Name","value":"names"},"value":{"kind":"Variable","name":{"kind":"Name","value":"catalogName"}}}]}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"edges"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"node"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"activeAlerts"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"alertType"}},{"kind":"Field","name":{"kind":"Name","value":"catalogName"}},{"kind":"Field","alias":{"kind":"Name","value":"alertDetails"},"name":{"kind":"Name","value":"arguments"}},{"kind":"Field","name":{"kind":"Name","value":"firedAt"}}]}}]}}]}}]}}]}}]} as unknown as DocumentNode<ActiveAlertsQueryQuery, ActiveAlertsQueryQueryVariables>;
export const AlertHistoryQueryDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"AlertHistoryQuery"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"catalogName"}},"type":{"kind":"ListType","type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"Name"}}}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"before"}},"type":{"kind":"NamedType","name":{"kind":"Name","value":"String"}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"last"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"Int"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"liveSpecs"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"by"},"value":{"kind":"ObjectValue","fields":[{"kind":"ObjectField","name":{"kind":"Name","value":"names"},"value":{"kind":"Variable","name":{"kind":"Name","value":"catalogName"}}}]}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"edges"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"node"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"alertHistory"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"before"},"value":{"kind":"Variable","name":{"kind":"Name","value":"before"}}},{"kind":"Argument","name":{"kind":"Name","value":"last"},"value":{"kind":"Variable","name":{"kind":"Name","value":"last"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"edges"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"cursor"}},{"kind":"Field","name":{"kind":"Name","value":"node"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"alertType"}},{"kind":"Field","alias":{"kind":"Name","value":"alertDetails"},"name":{"kind":"Name","value":"arguments"}},{"kind":"Field","name":{"kind":"Name","value":"catalogName"}},{"kind":"Field","name":{"kind":"Name","value":"firedAt"}},{"kind":"Field","name":{"kind":"Name","value":"resolvedAt"}}]}}]}},{"kind":"Field","name":{"kind":"Name","value":"pageInfo"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"FragmentSpread","name":{"kind":"Name","value":"PageInfoFields"}}]}}]}}]}}]}}]}}]}},{"kind":"FragmentDefinition","name":{"kind":"Name","value":"PageInfoFields"},"typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"PageInfo"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"hasNextPage"}},{"kind":"Field","name":{"kind":"Name","value":"hasPreviousPage"}},{"kind":"Field","name":{"kind":"Name","value":"startCursor"}},{"kind":"Field","name":{"kind":"Name","value":"endCursor"}}]}}]} as unknown as DocumentNode<AlertHistoryQueryQuery, AlertHistoryQueryQueryVariables>;
export const CreateDiscoverDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"mutation","name":{"kind":"Name","value":"CreateDiscover"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"draftId"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"Id"}}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"captureName"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"Name"}}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"dataPlane"}},"type":{"kind":"NamedType","name":{"kind":"Name","value":"String"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"createDiscover"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"draftId"},"value":{"kind":"Variable","name":{"kind":"Name","value":"draftId"}}},{"kind":"Argument","name":{"kind":"Name","value":"captureName"},"value":{"kind":"Variable","name":{"kind":"Name","value":"captureName"}}},{"kind":"Argument","name":{"kind":"Name","value":"dataPlane"},"value":{"kind":"Variable","name":{"kind":"Name","value":"dataPlane"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}}]}}]}}]} as unknown as DocumentNode<CreateDiscoverMutation, CreateDiscoverMutationVariables>;
export const CreateDraftDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"mutation","name":{"kind":"Name","value":"CreateDraft"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"detail"}},"type":{"kind":"NamedType","name":{"kind":"Name","value":"String"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"createDraft"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"detail"},"value":{"kind":"Variable","name":{"kind":"Name","value":"detail"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}}]}}]}}]} as unknown as DocumentNode<CreateDraftMutation, CreateDraftMutationVariables>;
export const StageDraftSpecsDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"mutation","name":{"kind":"Name","value":"StageDraftSpecs"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"draftId"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"Id"}}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"specs"}},"type":{"kind":"NonNullType","type":{"kind":"ListType","type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"DraftSpecInput"}}}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"stageDraftSpecs"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"draftId"},"value":{"kind":"Variable","name":{"kind":"Name","value":"draftId"}}},{"kind":"Argument","name":{"kind":"Name","value":"specs"},"value":{"kind":"Variable","name":{"kind":"Name","value":"specs"}}}]}]}}]} as unknown as DocumentNode<StageDraftSpecsMutation, StageDraftSpecsMutationVariables>;
export const GetSecretDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"GetSecret"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"secretName"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"String"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"secrets"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"filter"},"value":{"kind":"ObjectValue","fields":[{"kind":"ObjectField","name":{"kind":"Name","value":"catalogName"},"value":{"kind":"ObjectValue","fields":[{"kind":"ObjectField","name":{"kind":"Name","value":"in"},"value":{"kind":"ListValue","values":[{"kind":"Variable","name":{"kind":"Name","value":"secretName"}}]}}]}}]}},{"kind":"Argument","name":{"kind":"Name","value":"first"},"value":{"kind":"IntValue","value":"1"}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"edges"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"node"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"catalogName"}},{"kind":"Field","name":{"kind":"Name","value":"secretId"}}]}}]}}]}}]}}]} as unknown as DocumentNode<GetSecretQuery, GetSecretQueryVariables>;
export const SetSecretDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"mutation","name":{"kind":"Name","value":"SetSecret"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"catalogName"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"Name"}}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"document"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"JSON"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"setSecret"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"catalogName"},"value":{"kind":"Variable","name":{"kind":"Name","value":"catalogName"}}},{"kind":"Argument","name":{"kind":"Name","value":"document"},"value":{"kind":"Variable","name":{"kind":"Name","value":"document"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"changed"}},{"kind":"Field","name":{"kind":"Name","value":"secret"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"catalogName"}},{"kind":"Field","name":{"kind":"Name","value":"secretId"}}]}}]}}]}}]} as unknown as DocumentNode<SetSecretMutation, SetSecretMutationVariables>;
export const CapabilitiesDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"Capabilities"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"prefixes"}},"type":{"kind":"NonNullType","type":{"kind":"ListType","type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"String"}}}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"prefixes"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"by"},"value":{"kind":"ObjectValue","fields":[{"kind":"ObjectField","name":{"kind":"Name","value":"minCapability"},"value":{"kind":"EnumValue","value":"none"}}]}},{"kind":"Argument","name":{"kind":"Name","value":"filter"},"value":{"kind":"ObjectValue","fields":[{"kind":"ObjectField","name":{"kind":"Name","value":"prefix"},"value":{"kind":"ObjectValue","fields":[{"kind":"ObjectField","name":{"kind":"Name","value":"in"},"value":{"kind":"Variable","name":{"kind":"Name","value":"prefixes"}}}]}}]}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"edges"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"node"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"capabilities"}}]}}]}}]}}]}}]} as unknown as DocumentNode<CapabilitiesQuery, CapabilitiesQueryVariables>;
export const AuthRolesQueryDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"AuthRolesQuery"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"after"}},"type":{"kind":"NamedType","name":{"kind":"Name","value":"String"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"prefixes"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"by"},"value":{"kind":"ObjectValue","fields":[{"kind":"ObjectField","name":{"kind":"Name","value":"minCapability"},"value":{"kind":"EnumValue","value":"read"}}]}},{"kind":"Argument","name":{"kind":"Name","value":"first"},"value":{"kind":"IntValue","value":"7500"}},{"kind":"Argument","name":{"kind":"Name","value":"after"},"value":{"kind":"Variable","name":{"kind":"Name","value":"after"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"edges"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"node"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"prefix"}},{"kind":"Field","name":{"kind":"Name","value":"userCapability"}}]}}]}},{"kind":"Field","name":{"kind":"Name","value":"pageInfo"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"hasNextPage"}},{"kind":"Field","name":{"kind":"Name","value":"endCursor"}}]}}]}}]}}]} as unknown as DocumentNode<AuthRolesQueryQuery, AuthRolesQueryQueryVariables>;