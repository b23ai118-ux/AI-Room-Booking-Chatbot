# NexStay AI — AWS Deployment Guide

## Architecture Overview

```
User → CloudFront CDN → EC2 (Apache) → index.html
                      ↘ S3 Bucket   → css/, js/ assets
```

---

## Step 1: Launch EC2 Instance (Apache Web Server)

### 1.1 — Create EC2 Instance
1. Go to **AWS Console → EC2 → Launch Instance**
2. Choose: **Amazon Linux 2023** or **Ubuntu 22.04 LTS**
3. Instance type: **t2.micro** (free tier eligible)
4. Key Pair: Create or select an existing key pair
5. Security Group — open these ports:
   - **Port 22** (SSH) — from your IP
   - **Port 80** (HTTP) — from anywhere (0.0.0.0/0)
   - **Port 443** (HTTPS) — from anywhere (optional, for SSL)

### 1.2 — Install Apache on EC2
```bash
# SSH into your EC2 instance
ssh -i your-key.pem ec2-user@YOUR_EC2_PUBLIC_IP

# Update packages
sudo yum update -y              # Amazon Linux
# OR
sudo apt update && sudo apt upgrade -y   # Ubuntu

# Install Apache
sudo yum install httpd -y       # Amazon Linux
# OR
sudo apt install apache2 -y     # Ubuntu

# Start and enable Apache
sudo systemctl start httpd
sudo systemctl enable httpd
```

### 1.3 — Upload index.html to EC2
```bash
# From your local machine — upload index.html
scp -i your-key.pem index.html ec2-user@YOUR_EC2_IP:/tmp/

# On EC2 — move to Apache web root
sudo mv /tmp/index.html /var/www/html/index.html
sudo chmod 644 /var/www/html/index.html
```

---

## Step 2: Create S3 Bucket for Static Assets

### 2.1 — Create S3 Bucket
1. Go to **AWS Console → S3 → Create Bucket**
2. Bucket name: `nexstay-ai-assets` (must be globally unique)
3. Region: Same as your EC2 instance
4. **Uncheck** "Block all public access"
5. Check the acknowledgment and create bucket

### 2.2 — Enable Public Access Policy
Go to **Bucket → Permissions → Bucket Policy** and paste:
```json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Sid": "PublicReadGetObject",
      "Effect": "Allow",
      "Principal": "*",
      "Action": "s3:GetObject",
      "Resource": "arn:aws:s3:::nexstay-ai-assets/*"
    }
  ]
}
```

### 2.3 — Upload Assets to S3
```bash
# Install AWS CLI (if not installed)
pip install awscli
aws configure   # Enter Access Key, Secret, Region, output format

# Upload CSS files
aws s3 cp css/style.css     s3://nexstay-ai-assets/css/style.css
aws s3 cp css/responsive.css s3://nexstay-ai-assets/css/responsive.css

# Upload JS files
aws s3 cp js/chatbot.js  s3://nexstay-ai-assets/js/chatbot.js
aws s3 cp js/script.js   s3://nexstay-ai-assets/js/script.js

# Upload images
aws s3 sync images/ s3://nexstay-ai-assets/images/

# Set Content-Type headers
aws s3 cp s3://nexstay-ai-assets/css/style.css s3://nexstay-ai-assets/css/style.css \
    --content-type "text/css" --metadata-directive REPLACE
```

### 2.4 — Get S3 Object URLs
Your S3 URLs will follow this pattern:
```
https://nexstay-ai-assets.s3.REGION.amazonaws.com/css/style.css
https://nexstay-ai-assets.s3.REGION.amazonaws.com/css/responsive.css
https://nexstay-ai-assets.s3.REGION.amazonaws.com/js/chatbot.js
https://nexstay-ai-assets.s3.REGION.amazonaws.com/js/script.js
https://nexstay-ai-assets.s3.REGION.amazonaws.com/images/deluxe_room.png
```

---

## Step 3: Update index.html to Reference S3 URLs

Update the `<link>` and `<script>` tags in `index.html`:
```html
<!-- Replace local paths with S3 URLs -->
<link rel="stylesheet" href="https://nexstay-ai-assets.s3.us-east-1.amazonaws.com/css/style.css">
<link rel="stylesheet" href="https://nexstay-ai-assets.s3.us-east-1.amazonaws.com/css/responsive.css">

<!-- Update image paths in HTML (or handle via JS) -->
<!-- Update script sources -->
<script src="https://nexstay-ai-assets.s3.us-east-1.amazonaws.com/js/chatbot.js"></script>
<script src="https://nexstay-ai-assets.s3.us-east-1.amazonaws.com/js/script.js"></script>
```

Re-upload the updated `index.html` to EC2:
```bash
scp -i your-key.pem index.html ec2-user@YOUR_EC2_IP:/tmp/
ssh -i your-key.pem ec2-user@YOUR_EC2_IP "sudo mv /tmp/index.html /var/www/html/index.html"
```

---

## Step 4: Set Up CloudFront Distribution

### 4.1 — Create CloudFront Distribution
1. Go to **AWS Console → CloudFront → Create Distribution**
2. **Origin domain**: Enter your EC2 Public IP or DNS (e.g., `ec2-X-X-X-X.compute.amazonaws.com`)
3. **Origin protocol policy**: HTTP Only (or HTTPS if configured)
4. **Viewer protocol policy**: Redirect HTTP to HTTPS
5. **Cache policy**: CachingOptimized (or CachingDisabled for testing)
6. **Default root object**: `index.html`
7. Click **Create Distribution**

### 4.2 — Configure Custom Error Pages (Optional)
In your CloudFront distribution → **Error Pages**:
- 403 → `/index.html` → 200
- 404 → `/index.html` → 200

### 4.3 — Get Your CloudFront URL
After deployment (takes ~15 minutes):
```
https://XXXXXXXXXX.cloudfront.net
```

---

## Step 5: (Optional) Custom Domain with Route 53

```bash
# In Route 53 → Hosted Zones → Create Record
# Type: A
# Alias: Yes → CloudFront distribution
# Name: www.nexstay.ai (or your domain)
```

---

## Step 6: Verify Everything Works

| Test | URL | Expected |
|------|-----|----------|
| EC2 Direct | `http://YOUR_EC2_IP` | ✅ Site loads |
| CloudFront | `https://XXXX.cloudfront.net` | ✅ Site loads via CDN |
| S3 CSS | `https://bucket.s3.region.amazonaws.com/css/style.css` | ✅ CSS file visible |
| S3 JS  | `https://bucket.s3.region.amazonaws.com/js/script.js` | ✅ JS file visible |

---

## CORS Configuration for S3 (if needed)

If the browser blocks cross-origin requests, add this CORS policy to your S3 bucket:

**S3 → Permissions → CORS:**
```json
[
  {
    "AllowedHeaders": ["*"],
    "AllowedMethods": ["GET", "HEAD"],
    "AllowedOrigins": [
      "http://YOUR_EC2_IP",
      "https://XXXX.cloudfront.net",
      "https://www.yourdomain.com"
    ],
    "ExposeHeaders": []
  }
]
```

---

## Cost Estimate (Monthly)

| Service | Usage | Approx. Cost |
|---------|-------|--------------|
| EC2 t2.micro | 750 hrs (free tier) | **$0–$9** |
| S3 Storage | ~50 MB | **<$0.01** |
| S3 Requests | 10,000 req | **<$0.01** |
| CloudFront | 1 GB transfer | **~$0.09** |
| Route 53 | 1 hosted zone | **$0.50/month** |
| **Total** | | **~$0–$10/month** |

---

## Quick Deployment Script

```bash
#!/bin/bash
# deploy.sh — Run from your project root

BUCKET="nexstay-ai-assets"
EC2_IP="YOUR_EC2_PUBLIC_IP"
KEY="your-key.pem"
REGION="us-east-1"

echo "🚀 Deploying NexStay AI to AWS..."

# Upload assets to S3
echo "📦 Uploading to S3..."
aws s3 sync css/     s3://$BUCKET/css/     --region $REGION
aws s3 sync js/      s3://$BUCKET/js/      --region $REGION
aws s3 sync images/  s3://$BUCKET/images/  --region $REGION

# Update index.html with S3 URLs
# (manually update href/src first)

# Upload HTML to EC2
echo "🖥️ Uploading HTML to EC2..."
scp -i $KEY index.html ec2-user@$EC2_IP:/tmp/
ssh -i $KEY ec2-user@$EC2_IP "sudo mv /tmp/index.html /var/www/html/index.html && sudo systemctl reload httpd"

echo "✅ Deployment complete!"
echo "🌐 Visit: http://$EC2_IP"
```

---

*NexStay AI — Powered by HTML5, CSS3, Vanilla JS | Deployed on AWS EC2 + S3 + CloudFront*
