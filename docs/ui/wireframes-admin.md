# Admin Wireframes (ASCII)

## Overview
```
--------------------------------------------------
Header: Logo | Search | PlanBadge | Profile | Notifs
--------------------------------------------------
SideNav: Overview | Users | Payments | Policies | Services | Audit
--------------------------------------------------
Cards: [Orchestrator][Strategy][Executor][MarketData][Portfolio]
        status chip | latency | error rate | link: details
Incidents List:
  [sev][svc][title.....................][time][status]
--------------------------------------------------
```

## Users
```
Header + Filters (search, role, plan)
--------------------------------------------------
Table: User | Email | Role | Plan | Active | Updated | Actions
Row -> click opens Drawer:
  - Profile: name/email/id
  - Roles: admin/trader/viewer (chips)
  - Plan badge + entitlements timeline
  - Action: [Set Plan] (free/pro/enterprise) [Active toggle]
  - Save/Cancel | Error banner | Toast on success
--------------------------------------------------
```

## Payments
```
Tabs: Subscriptions | Invoices | Stripe Events
--------------------------------------------------
Subscriptions Table: User | Plan | Status | Renew | Updated | Actions
Invoices Table: User | Amount | Status | Date | Download
Events List: type | id | created | payload preview
--------------------------------------------------
```

## Policies
```
Table: Name | Type (rate/risk/flag) | Value | Updated | Actions
Row -> Edit Drawer:
  - Fields per type (e.g., maxOrdersPerMin, maxOrderNotional, feature flag)
  - Version note
  - Save/Cancel | Error banner
Change Log sidebar: version, actor, time, diff
--------------------------------------------------
```

## Services
```
Service Grid:
 [Svc][status][latency][error%][breaker toggle][details link]
Details Drawer:
  - Health probe results
  - Recent incidents
  - Links to logs/dashboards
--------------------------------------------------
```

## Audit Logs
```
Filters: actor, resource, action, date range
Table: Time | Actor | Action | Resource | Result | Metadata
Row -> Detail Drawer: payload JSON, correlation id
--------------------------------------------------
```

