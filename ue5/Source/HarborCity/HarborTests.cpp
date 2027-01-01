#include "CoreMinimal.h"
#if WITH_DEV_AUTOMATION_TESTS
#include "Misc/AutomationTest.h"
#include "Misc/FileHelper.h"
#include "Misc/Paths.h"
#include "Materials/MaterialInterface.h"
#include "Sound/SoundWave.h"
#include "County.h"
#include "SaveData.h"
#include "MeshView.h"
#include "SkyTable.h"
#include "ShadowControl.h"
IMPLEMENT_SIMPLE_AUTOMATION_TEST(FHarborContentCheck,"HarborCity.Native.ContentAndSaves",EAutomationTestFlags::EditorContext|EAutomationTestFlags::EngineFilter)
bool FHarborContentCheck::RunTest(const FString& Parameters)
{
 (void)Parameters;
 for(const TCHAR* Name:{TEXT("/Game/Harbor/M_County.M_County"),TEXT("/Game/Harbor/M_Cards.M_Cards"),TEXT("/Game/Harbor/M_Tide27.M_Tide27")})
  TestNotNull(Name,LoadObject<UMaterialInterface>(nullptr,Name));
 for(const TCHAR* Name:{TEXT("/Game/Harbor/City.City"),TEXT("/Game/Harbor/EngineLoop.EngineLoop")})
  TestNotNull(Name,LoadObject<USoundWave>(nullptr,Name));
 const auto Root=FPaths::ProjectContentDir()/TEXT("HarborData");
 FString Rows;TArray<uint8> Pack;
 if(!TestTrue(TEXT("Records"),FFileHelper::LoadFileToString(Rows,*(Root/TEXT("City.tsv")))))return false;
 if(!TestTrue(TEXT("Geometry"),FFileHelper::LoadFileToArray(Pack,*(Root/TEXT("Meshes.hcb")))))return false;
 hc::County City;
 if(!TestTrue(TEXT("Parse"),City.read(TCHAR_TO_UTF8(*Rows))))return false;
 TArray<uint8> Ambient;
 hc::SkyTable Data;
 if(!TestTrue(TEXT("Sky table"),FFileHelper::LoadFileToArray(Ambient,*(Root/TEXT("Sky.hao")))&&Data.open(Ambient.GetData(),Ambient.Num())))return false;
 for(const auto& Item:City.assets){
  hc::MeshView View;
  if(!TestTrue(TEXT("Decode HC21 through Unreal"),Item.start>=0&&int64(Item.start)+Item.size<=Pack.Num()&&View.open(Pack.GetData()+Item.start,Item.size)))return false;
  bool Expected=Item.key=="base"||Item.key[0]=='t';
  bool Found=Data.lookup(Item.start,View.n,Pack.GetData()+Item.start,Item.size)!=nullptr;
  if(!TestTrue(TEXT("Sky binding"),Expected==Found))return false;
 }
 City.enter();
 TestEqual(TEXT("Starting vehicle"),City.ride,0);
 auto Record=hc::Journal::pack(City,4);
 uint64_t Sequence=0;
 TestTrue(TEXT("Restore native save"),hc::Journal::load(City,Record,Sequence)&&Sequence==4&&City.ride==0);
 return true;
}
IMPLEMENT_SIMPLE_AUTOMATION_TEST(FHarborShadowCheck,"HarborCity.Native.ShadowSwitch",EAutomationTestFlags::EditorContext|EAutomationTestFlags::EngineFilter)
bool FHarborShadowCheck::RunTest(const FString& Parameters)
{
 (void)Parameters;
 FHarborShadowControl Switch;
 if(!Switch.Available()){
  AddInfo(TEXT("RT unavailable. Only testing fallback rejection."));
  return TestFalse(TEXT("Reject unavailable RT"),Switch.Select(true));
 }
 const int32 Before=Switch.Setting()->GetInt();
 TestTrue(TEXT("Request ray shadows"),Switch.Select(true)&&Switch.Requested());
 TestTrue(TEXT("Request shadow maps"),Switch.Select(false)&&!Switch.Requested());
 Switch.Restore();
 TestEqual(TEXT("Restore renderer preference"),Switch.Setting()->GetInt(),Before);
 return true;
}
#endif
