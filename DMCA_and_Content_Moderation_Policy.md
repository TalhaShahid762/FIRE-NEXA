
# FireNexa: DMCA & Content Moderation Policy

**Effective Date:** [Date]

This document outlines FireNexa's policy regarding copyright infringement and content moderation. Our goal is to protect intellectual property rights while fostering a safe and trustworthy marketplace.

---

## 1. Reporting Infringing or Prohibited Content

Users can report content they believe violates our policies or infringes on their copyright. Reports should be submitted through our official reporting form.

### User Reporting Form Fields

A reporting form should be made available on the site, collecting the following information:

-   **Reporter Information:**
    -   `reporterName`: Full Name
    -   `reporterEmail`: Contact Email
    -   `reporterAddress`: Physical Address
    -   `relationshipToContent`: (e.g., Copyright Owner, Authorized Agent, Concerned User)

-   **Infringing Content Details:**
    -   `infringingContentURL`: The URL of the FireNexa product page.
    -   `contentTitle`: The title of the product listing.
    -   `sellerUsername`: The name of the seller being reported.

-   **For Copyright (DMCA) Claims:**
    -   `originalWorkURL`: A URL to the original copyrighted work.
    -   `copyrightRegistrationNumber`: (Optional) Official registration number, if available.
    -   `infringementDescription`: A detailed description of how the content infringes on the copyright.

-   **For Other Policy Violations (e.g., Prohibited Content):**
    -   `violationType`: (Dropdown: Prohibited Content, Hate Speech, Misinformation, etc.)
    -   `violationDescription`: A detailed description of the policy violation.

-   **Legal Statements (Required for DMCA):**
    -   `goodFaithBeliefStatement`: Checkbox confirming a good faith belief that the use of the material is not authorized.
    -   `accuracyStatement`: Checkbox confirming that the information in the notification is accurate.
    -   `perjuryStatement`: Checkbox acknowledging, under penalty of perjury, that the reporter is authorized to act on behalf of the copyright owner.
    -   `electronicSignature`: Full name typed, serving as an electronic signature.

When submitted, this form should create a new document in a `moderation_reports` collection in MongoDB.

---

## 2. Admin Review Workflow

All reports are reviewed by our trained moderation team. The process is managed through an internal admin panel.

1.  **Triage (New Reports):**
    -   A new report enters the queue with a `status: new`.
    -   An admin reviews the report for completeness. If incomplete, it may be rejected. If valid, it is moved to `status: under_review`.

2.  **Investigation (`under_review`):**
    -   The admin examines the allegedly infringing content on FireNexa.
    -   **For DMCA Claims:** The admin verifies the provided proof of original work against the reported content.
    -   **For Policy Violations:** The admin assesses the content against FireNexa's Prohibited Content Policy.

3.  **Decision & Action:**
    -   **Violation Found:** If the report is valid, the admin escalates the case for takedown. The report is marked `status: action_required`.
    -   **No Violation:** If the report is unfounded, it is marked `status: rejected`. The reporter may be notified with a brief explanation.

4.  **Enforcement (Takedown):**
    -   The admin triggers the takedown script using the `productId` and `reportId`.
    -   The script deactivates the content and logs the action.
    -   The report is marked `status: completed`.

---

## 3. Takedown Endpoint Logic (Pseudocode)

This logic is implemented in the `/api/admin/takedown` endpoint, which is restricted to admin users.

```python
# In backend/moderation.py

@app.route("/api/admin/takedown", methods=['POST'])
@admin_required # Middleware to ensure only admins can call this
def takedown_content():
    # 1. Get `productId` and `reportId` from the request body.
    product_id = request.json.get('productId')
    report_id = request.json.get('reportId')

    # 2. Update the product status in the database.
    # Change the product's `status` from `active` to `inactive`.
    # This will hide it from public view.
    db.products.update_one(
        {"_id": ObjectId(product_id)},
        {"$set": {"status": "inactive", "takedownAt": now()}}
    )

    # 3. Disable the associated video stream.
    # Get the `videoId` from the product document.
    # Call the video provider's API (e.g., Mux, Cloudflare) to disable or delete the stream.
    # Example: `cloudflare.videos.delete(product.videoId)`

    # 4. Log the action.
    # Update the corresponding document in the `moderation_reports` collection.
    # Set `status` to `completed` and note the `actionTaken`.
    db.moderation_reports.update_one(
        {"_id": ObjectId(report_id)},
        {"$set": {"status": "completed", "actionTaken": "takedown"}}
    )

    # 5. Send email notifications.
    # Trigger emails to the infringing seller and the original reporter.
    # See email templates below.

    return {"message": "Content taken down successfully"}, 200
```

---

## 4. Email Communication Templates

### Template 1: Notice to Infringing User

**Subject: Action Required: Your FireNexa Listing Has Been Removed**

Dear [Seller Name],

We are writing to inform you that your product listing, **"[Product Title]"**, has been removed from FireNexa because we received a notification that it infringes on a third party's copyright or violates our Content Policy.

**Report ID:** [Report ID]
**Listing URL:** [Infringing Content URL]

Our platform is committed to protecting intellectual property. Repeated violations may result in the permanent suspension of your account.

If you believe this was a mistake, you may file a counter-notice by replying to this email with a detailed explanation and any supporting evidence. Please note that filing a false counter-notice may have legal consequences.

Sincerely,
The FireNexa Trust & Safety Team

### Template 2: Notification to Reporter

**Subject: Update on Your FireNexa Content Report**

Dear [Reporter Name],

Thank you for helping us maintain a safe and legal marketplace. We are writing to update you on your recent report regarding the content titled **"[Product Title]"**.

**Report ID:** [Report ID]

We have reviewed your report and have taken action to remove the content from our platform.

We appreciate you taking the time to report this issue.

Sincerely,
The FireNexa Trust & Safety Team

### Template 3: Counter-Notice Acknowledgment

**Subject: We Have Received Your Counter-Notice**

Dear [Seller Name],

This email confirms that we have received your counter-notice regarding the removal of your listing, **"[Product Title]"**.

We will now forward your notice to the original complainant. Please be aware that if they do not inform us within 10-14 business days that they have filed a legal action seeking a court order to restrain you from engaging in the infringing activity, we may reinstate the content.

Thank you for your cooperation.

Sincerely,
The FireNexa Trust & Safety Team
