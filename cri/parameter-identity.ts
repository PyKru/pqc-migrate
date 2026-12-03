/**
 * CRI-RI façade for shared parameter-identity contracts (CRI-TRANSFORM-01-B03).
 * Full research records remain in `./types`; this re-exports the shared thin refs.
 */
export {
  CRI_PARAMETER_IDENTITY_SCHEMA_VERSION,
  createAlgorithmFamilyRef,
  createAlgorithmRef,
  createParameterIdentityBundle,
  createParameterSetRef,
  hasParameterSetBinding,
} from "../shared/domain/cryptography/parameter-identity";

export type {
  AlgorithmFamilyRef,
  AlgorithmRef,
  ParameterIdentityBundle,
  ParameterIdentityRef,
  ParameterSetRef,
} from "../shared/domain/cryptography/parameter-identity";
