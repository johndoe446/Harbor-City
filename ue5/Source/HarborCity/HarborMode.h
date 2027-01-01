#pragma once
#include "CoreMinimal.h"
#include "GameFramework/GameModeBase.h"
#include "GameFramework/HUD.h"
#include "GameFramework/PlayerController.h"
#include "HarborMode.generated.h"

struct FHarborRuntime;

UCLASS()
class HARBORCITY_API AHarborController : public APlayerController
{
 GENERATED_BODY()
public:
 AHarborController();
};

UCLASS()
class HARBORCITY_API AHarborMode : public AGameModeBase
{
 GENERATED_BODY()
public:
 AHarborMode();
 void StartPlay() override;
 void Tick(float DeltaSeconds) override;
 void EndPlay(const EEndPlayReason::Type Reason) override;
 FHarborRuntime* Run=nullptr;
};

UCLASS()
class HARBORCITY_API AHarborHUD : public AHUD
{
 GENERATED_BODY()
public:
 void DrawHUD() override;
};
