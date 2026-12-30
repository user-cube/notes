---
title: 05 - CI/CD with GitOps
description: "The complete path of a change, from the code to the cluster, with two repositories and a GitOps operator."
---

CI and GitOps work together: **CI creates the image**, and the **GitOps operator puts it in the cluster**.

---

## Two Repositories

It is common, and recommended, to have at least two:

| Repository | Content |
|---|---|
| **Application** | The code, the tests and the Dockerfile |
| **Configuration** | The Kubernetes files |

Reasons to separate them:

- Changing the number of replicas does not need a new build
- The history of the configuration is easier to read
- Each one can have different permissions
- The pipeline does not start itself again when it updates the configuration

---

## The Complete Path

```mermaid
flowchart TB

D[Developer] -->|commit| A[(Application repository)]
A --> CI[CI pipeline<br/>test and build]
CI -->|push the image| R[(Image registry)]
CI -->|update the version| C[(Configuration repository)]
O[GitOps operator] -->|pulls| C
O -->|applies| K[Cluster]
K -->|pulls the image| R
```

1. A developer changes the code
2. The pipeline runs the tests and builds the image
3. It sends the image to the registry
4. It updates the version in the configuration repository, usually with a pull request
5. After the merge, the operator applies the change
6. The nodes pull the new image

The pipeline never connects to the cluster.

---

## Example Pipeline

With GitHub Actions, in the application repository:

```yaml
# .github/workflows/release.yaml
name: release
on:
  push:
    branches: [main]

permissions:
  contents: read
  packages: write

jobs:
  release:
    runs-on: ubuntu-latest
    env:
      IMAGE: ghcr.io/example/shop
    steps:
      - uses: actions/checkout@v7

      - name: Test
        run: make test

      - uses: docker/login-action@v4
        with:
          registry: ghcr.io
          username: ${{ github.actor }}
          password: ${{ secrets.GITHUB_TOKEN }}

      - uses: docker/build-push-action@v7
        with:
          context: .
          push: true
          tags: ${{ env.IMAGE }}:${{ github.sha }}

      - uses: actions/checkout@v7
        with:
          repository: example/shop-config
          token: ${{ secrets.CONFIG_REPO_TOKEN }}
          path: config

      - name: Open a pull request with the new version
        working-directory: config/production
        env:
          GH_TOKEN: ${{ secrets.CONFIG_REPO_TOKEN }}
        run: |
          git switch -c "shop-${GITHUB_SHA}"
          kustomize edit set image "${IMAGE}=${IMAGE}:${GITHUB_SHA}"
          git config user.name "release-bot"
          git config user.email "release-bot@example.com"
          git commit -am "Update shop to ${GITHUB_SHA}"
          git push origin HEAD
          gh pr create --fill
```

> [!note]
> With `context: .`, the image is built from the files in the folder of the pipeline, including those created by earlier steps. Without it, this action gets the files directly from the commit in Git, and ignores the others.

`CONFIG_REPO_TOKEN` is a token with access only to the configuration repository.

The last step changes this file:

```yaml
# production/kustomization.yaml
apiVersion: kustomize.config.k8s.io/v1beta1
kind: Kustomization
resources:
  - deployment.yaml
  - service.yaml
images:
  - name: ghcr.io/example/shop
    newTag: 3f2a9c1
```

> [!note]
> There is another option: **Argo CD Image Updater** and the image automation of **Flux** watch the registry, and update the version by themselves.

---

## Go Back to an Earlier Version

The best way is to undo the commit in the configuration repository:

```bash
git revert <commit>
git push
```

The operator applies the earlier version, and Git continues to show what is in the cluster.

> [!warning]
> Argo CD also has a rollback button, but by default it does not work while automatic sync is on. Otherwise, the next sync would install the version with the problem again, because it is still in Git.

To go back **automatically** when the metrics are bad, we need another tool, such as Argo Rollouts or Flagger.

> [!note]
> Undoing the configuration does not undo changes in the database. Those need their own plan.

---

## Key Takeaways

- CI creates and publishes the image; the GitOps operator installs it
- Use one repository for the code and another for the configuration
- To go back, undo the commit in Git
