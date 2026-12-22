# A GitLab pipeline that checks the record

[`mnema-record.gitlab-ci.yml`](mnema-record.gitlab-ci.yml) is one job for merge request pipelines. It
installs mnema and runs `mnema verify --require=signed --since "$CI_MERGE_REQUEST_DIFF_BASE_SHA"`:
the record only grew since the base of the merge request, and every tail is signed. It reads git
and no secret, so it runs for a merge request from a fork too.

Take it into a project by copying the file next to your `.gitlab-ci.yml`, or by including it, and
let merge request pipelines start, because rules inside an included file do not start them on
their own:

```yaml
include:
  - local: mnema-record.gitlab-ci.yml

workflow:
  rules:
    - if: $CI_PIPELINE_SOURCE == "merge_request_event"
    - if: $CI_COMMIT_BRANCH == $CI_DEFAULT_BRANCH
```

The job asks for the whole history (`GIT_DEPTH: "0"`), because `--since` needs the base commit in the
clone and a shallow clone does not hold it. When the base is still missing, the job says which
variable named it and fetches it before the check.

What the job does not do: it does not judge who approved the change, and it does not comment on
the merge request. A test runs its script lines in a scratch repository
(`packages/code/tests/the-gitlab-template-runs.test.ts`), and the file validates against the CI schema
GitLab publishes. It was not run on a real merge request.
