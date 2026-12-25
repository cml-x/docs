---
title: Architecture and Components
sidebar_position: 0.5
---

Integration Fabric is where integrations are designed and versioned before anything runs. The
rest of this documentation calls it **Project Manager**; in the console it is the application
named **Integration Fabric**. It is made of four parts that work on the same projects.

![Integration Fabric is made of an online designer and a schema designer, a Git provider and a schema registry; what is released is published to Assets Explorer, from where it is reused or deployed to an environment](/img/projects/integration-fabric.drawio.png)

## The four parts

| Part | What it does | What it keeps |
|---|---|---|
| **Online designer** | Builds routes in the browser, visually or as code, with no local installation | Nothing, since it commits to the repository of the project |
| **Schema designer** | Edits the contracts of your APIs and messages in the browser | Nothing, because it saves to RMIA Schema Registry |
| **Git provider** | Holds one repository per project, its branches and its releases | The source and its history |
| **RMIA Schema Registry** | Stores every contract and each of its versions | OpenAPI, AsyncAPI, JSON Schema, Avro, Protobuf, GraphQL, XSD and WSDL documents |

The two designers are editors; the Git provider and RMIA Schema Registry are where the work is
stored. Nothing is kept in the designers themselves, so a project can be opened by anyone who
may access it, from any browser.

## Online designer and its catalog

The online designer does not ship a fixed list of building blocks. It reads its catalog from
the **Asset Service**: the Camel components, the Kamelets and the templates available to your
business unit.

The consequence is that a Kamelet or a template published by one team appears in the designer
of the others, without an upgrade of anything. See
[Camel dependencies](/projects/use-a-component) for how a component reaches a build.

## Managed or external Git provider

Every organization starts on the Managed Git Provider, with nothing to set up, because the platform runs it, in the same region as the business unit. An organization
can connect its own instead, so that the source stays where its teams and its pipelines already
work:

| Provider | Hosting |
|---|---|
| **Managed Git Provider** | Run by the platform, in the region of the business unit |
| **GitLab** | gitlab.com or a GitLab you host |
| **GitHub** | github.com or GitHub Enterprise Server |
| **Gitea** | A Gitea you host |

The provider is chosen on the **Git Source** page of Integration Fabric, in its menu or from the
settings button of the list of projects. It holds for every project of the business unit; a
GitLab, GitHub or Gitea is reached with an address, a group or organization and a token, checked
before it is saved.

Whatever the provider, a project is one repository, edited in the online designer or with any
Git client. [Repository Reference](/projects/repos) describes the screens.

## Schema designer and schema registry

A contract is designed in the schema designer and saved to RMIA Schema Registry, where each
change is a new version. [Schema Registry Reference](/projects/schemas) lists the formats.

## Publication to Assets Explorer

What Integration Fabric produces is published to **Assets Explorer**, the searchable side of the
Asset Service. It is published for two uses:

| Use | What is published | Who takes it |
|---|---|---|
| **Reuse** | Templates and Kamelets | Another team, starting a project or adding a connector in the designer |
| **Deployment** | Releases | Runtime Manager, which builds and runs a release in an environment |

This closes the loop of the diagram, since the catalog the designer reads on the left is fed by what
was published on the right. [Asset Catalog Model](/library/asset-catalog-model) explains what
the catalog is for.
