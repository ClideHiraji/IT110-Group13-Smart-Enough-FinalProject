<!DOCTYPE html>
<html>
<head>
    <style>
        body {
            font-family: Arial, sans-serif;
            background: #f4f4f4;
            padding: 20px;
            margin: 0;
        }
        .container {
            background: white;
            padding: 30px;
            border-radius: 10px;
            max-width: 500px;
            margin: 0 auto;
            box-shadow: 0 2px 10px rgba(0,0,0,0.1);
        }
        .header {
            text-align: center;
            margin-bottom: 30px;
        }
        .header h1 {
            color: #4F46E5;
            margin: 0;
            font-size: 28px;
        }
        .code {
            font-size: 36px;
            font-weight: bold;
            color: #4F46E5;
            letter-spacing: 8px;
            text-align: center;
            padding: 20px;
            background: #EEF2FF;
            border-radius: 8px;
            margin: 20px 0;
        }
        .purpose {
            background: #F3F4F6;
            padding: 10px;
            border-radius: 5px;
            text-align: center;
            margin: 20px 0;
            font-weight: 600;
        }
        .footer {
            color: #666;
            font-size: 12px;
            text-align: center;
            margin-top: 30px;
            padding-top: 20px;
            border-top: 1px solid #E5E7EB;
        }
        .warning {
            text-align: center;
            color: #DC2626;
            font-weight: bold;
            margin: 15px 0;
        }
    </style>
</head>
<body>
    <div class="container">
        <div class="header">
            <h1>Smart Enough?</h1>
        </div>
        
        <p>Hello!</p>
        
        <div class="purpose">
            Purpose: {{ ucwords(str_replace('_', ' ', $purpose)) }}
        </div>
        
        <p>Your verification code is:</p>
        
        <div class="code">{{ $code }}</div>
        
        <p class="warning">
            This code will expire in 10 minutes.
        </p>
        
        <p>If you didn't request this code, please ignore this email.</p>
        
        <div class="footer">
            © {{ date('Y') }} Smart Enough? All rights reserved.
        </div>
    </div>
</body>
</html>
