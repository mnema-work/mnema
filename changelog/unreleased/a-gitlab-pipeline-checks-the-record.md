Added

- **A GitLab template that holds a merge request to the record of its base.**
  `examples/gitlab/mnema-record.gitlab-ci.yml` is one job for merge request pipelines that runs
  `mnema verify --require=signed --since "$CI_MERGE_REQUEST_DIFF_BASE_SHA"` on the whole history, with no secret, and
  `examples/gitlab/README.md` says how to include it.
