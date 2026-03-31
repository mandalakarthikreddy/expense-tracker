$Env:JAVA_HOME = "c:\Users\manda\OneDrive\Desktop\EcpenceTrackerSystem\jdk\jdk-17.0.10+7"
$Env:Path = "$Env:JAVA_HOME\bin;" + $Env:Path

# Start Backend
Start-Process powershell -ArgumentList "-NoExit -Command `"cd c:\Users\manda\OneDrive\Desktop\EcpenceTrackerSystem\EcpernceTrackingSystem-Backend; `$Env:JAVA_HOME='c:\Users\manda\OneDrive\Desktop\EcpenceTrackerSystem\jdk\jdk-17.0.10+7'; `$Env:Path=`"`$Env:JAVA_HOME\bin;`$Env:Path`"; ./mvnw.cmd spring-boot:run`""

# Start Frontend
Start-Process powershell -ArgumentList "-NoExit -Command `"cd c:\Users\manda\OneDrive\Desktop\EcpenceTrackerSystem\expencetracker-fronted; npm run dev -- --open`""
