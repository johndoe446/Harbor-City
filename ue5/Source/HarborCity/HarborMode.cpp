#include "HarborMode.h"
#include "County.h"
#include "MeshView.h"
#include "SkyTable.h"
#include "District.h"
#include "ShadowControl.h"
#include "Budget.h"
#include "SlotIO.h"
#include "StreamPlan.h"
#include "Phone.h"
#include "Route.h"
#include "UnrealClient.h"
#include "HAL/PlatformMemory.h"
#include "Async/Async.h"
#include "Sound/SoundWaveProcedural.h"
#include "HAL/IConsoleManager.h"
#include "Camera/CameraActor.h"
#include "Camera/CameraComponent.h"
#include "Components/AudioComponent.h"
#include "Components/PointLightComponent.h"
#include "Components/SpotLightComponent.h"
#include "Materials/MaterialInstanceDynamic.h"
#include "Components/DirectionalLightComponent.h"
#include "Components/ExponentialHeightFogComponent.h"
#include "Components/SkyAtmosphereComponent.h"
#include "Components/SkyLightComponent.h"
#include "Engine/Canvas.h"
#include "Engine/Engine.h"
#include "Engine/World.h"
#include "HAL/FileManager.h"
#include "InputCoreTypes.h"
#include "Kismet/GameplayStatics.h"
#include "Materials/MaterialInterface.h"
#include "Misc/FileHelper.h"
#include "Misc/Paths.h"
#include "Misc/DateTime.h"
#include "Modules/ModuleManager.h"
#include "ProceduralMeshComponent.h"
#include "Sound/SoundWave.h"
#include "Sound/SoundAttenuation.h"

IMPLEMENT_PRIMARY_GAME_MODULE(FDefaultGameModuleImpl, HarborCity, "HarborCity");

namespace {
FVector loc(hc::Pt P,double H=0){return FVector(P.z*100,P.x*100,H*100);}
FString strHC(const std::string& S){return FString(UTF8_TO_TCHAR(S.c_str()));}
const FLinearColor Aqua(.12f,.94f,.78f),Gold(1,.63f,.18f),Ink(.01f,.023f,.045f,.85f);
struct FGeoHC{
 TArray<FVector> V,N;
 TArray<int32> I;
 TArray<FVector2D> UV,SkyUV;
 TArray<FColor> Colors;
 TArray<FProcMeshTangent> Tangents;
 bool Read(FArchive& Ar,const hc::Asset& Item,bool Low,const hc::SkyTable& SkyData){
  if(Item.start<0||Item.size>16777216||Item.size<=0||int64(Item.start)+Item.size>Ar.TotalSize())return false;
  TArray<uint8> Data;Data.SetNumUninitialized(Item.size);
  Ar.Seek(Item.start);Ar.Serialize(Data.GetData(),Item.size);if(Ar.IsError())return false;
  hc::MeshView View;
  if(!View.open(Data.GetData(),Data.Num()))return false;
  const int32 Count=int32(View.n);
  const uint8* Hits=SkyData.lookup(Item.start,View.n,Data.GetData(),Data.Num());
  if(Hits)SkyUV.Reserve(Count);
  const uint32 Start=(Low&&View.proxy)?View.total:0;
  const uint32 Length=Start?View.proxy:View.total;
  I.Reserve(int32(Length));
  for(uint32 J=0;J<Length;++J){
   const uint32 Index=View.index(Start+J);if(Index>=View.n)return false;
   I.Add(int32(Index));
  }
  V.Reserve(Count);N.Reserve(Count);UV.Reserve(Count);Colors.Reserve(Count);
  for(int32 J=0;J<Count;++J){
   float F[3];const uint8* B=View.read(J,F);
   for(float Value:F)if(!(FMath::Abs(Value)<2.e6f))return false;
   V.Emplace(F[0],F[1],F[2]);
   N.Add(FVector(int8(B[0]),int8(B[1]),int8(B[2])).GetSafeNormal());
   bool Ground=Item.key[0]!='c'&&Item.key[0]!='p'&&F[2]>=0&&F[2]<32&&int8(B[2])>115;
   UV.Emplace(B[3]/255.,Ground?1.:0.);
   if(Hits)SkyUV.Emplace(hc::SkyTable::sample(Hits,J)/15.,0.);
   FColor Color=FLinearColor::FromSRGBColor(FColor(B[4],B[5],B[6])).ToFColor(false);
   Color.A=B[7];Colors.Add(Color);
  }
  return true;
 }
};
struct FDrawHC{UProceduralMeshComponent* Component=nullptr;FString Asset;};
struct FButtonHC{FString Name;float X,Y,W,H;};
TArray<FButtonHC> PadsHC(float W,float H){
 float D=FMath::Min(W/12.f,H/6.9f);
 TArray<FButtonHC> B;
 auto add=[&](const TCHAR* Name,float X,float Y){B.Add(FButtonHC{FString(Name),X,H-D*Y,.94f*D,.91f*D});};
 add(TEXT("PHONE"),2.45f*D,2.45f);
 add(TEXT("<"),.35f*D,1.45f);add(TEXT(">"),1.4f*D,1.45f);
 add(TEXT("GO"),W-1.35f*D,2.45f);add(TEXT("REV"),W-1.35f*D,1.45f);
 add(TEXT("CAR"),W-2.4f*D,1.45f);add(TEXT("USE"),W-2.4f*D,2.45f);
 add(TEXT("SWAP"),.35f*D,2.45f);add(TEXT("TEAM"),1.4f*D,2.45f);
 add(TEXT("VIEW"),2.45f*D,1.45f);add(TEXT("JOB"),W-3.45f*D,1.45f);
 return B;
}
}

struct FHarborRuntime {
 hc::County Game;hc::Phone Phone;
 FHarborSlots Saves;
 hc::StreamPlan Planner;
 hc::SkyTable SkyData;
 FHarborShadowControl Shadows;
 bool SkyApplied=false,HasBake=false;
 int32 WorkerLimit=3,CacheLimit=96;
 AActor* Host=nullptr;
 ACameraActor* Camera=nullptr;
 APlayerController* PC=nullptr;
 UMaterialInterface* Mat=nullptr;
 UAudioComponent* Motor=nullptr;
 UAudioComponent* Ambience=nullptr;
 TUniquePtr<FArchive> Pack;
 TMap<FString,int32> ByName;
 TMap<FString,FDrawHC> Display;
 TMap<FString,TSharedPtr<FGeoHC>> Cache;
 TSet<FString> Seen,Held;
 TArray<FButtonHC> Pads;int32 OldW=-1,OldH=-1;
 bool Ready=false,First=false,Map=false,Touch=false;
 double Carry=0,Orbit=0;
 FString Error=TEXT("Loading Harbor City");
 template<class T> T* NewPart(){
  T* C=NewObject<T>(Host);C->SetMobility(EComponentMobility::Movable);
  Host->AddInstanceComponent(C);C->RegisterComponent();return C;
 }
 TArray<UProceduralMeshComponent*> Pool;
 TMap<FString,TFuture<TSharedPtr<FGeoHC>>> Tasks;
 TSet<FString> Billboards;
 TSet<FString> Needed;
 TMap<FString,TSharedPtr<FGeoHC>> Prefetch;
 bool RootCards=false,RootMat=false;
 UMaterialInterface* Cards=nullptr;
 UProceduralMeshComponent* Batch=nullptr;
 USoundWaveProcedural* Wave=nullptr;
 UAudioComponent* PlayerTone=nullptr;
 hc::Budget Budget;
 hc::Capture Stats;
 double LastStamp=0;
 void Measure(){
  double Now=FPlatformTime::Seconds();
  if(PC->WasInputKeyJustPressed(EKeys::B)){
   LastStamp=Now;Stats.begin(3000);Game.say("Measuring the next 3000 frames");return;
  }
  if(!Stats.recording)return;
  double Delta=Now-LastStamp;LastStamp=Now;
  if(!Stats.add(Delta))return;
  FString Summary=FString::Printf(TEXT("%.1f FPS    p50 %.1f   p95 %.1f   p99 %.1f ms"),Stats.fps,Stats.p50,Stats.p95,Stats.p99);
  FString CSV=FString::Printf(TEXT("fps,low1,low01,worst_ms,spikes_over_33ms,width,height,tier,end_percent,rt_requested_at_end,baked_ao_at_end,peak_process_bytes\n%.4f,%.4f,%.4f,%.4f,%d,%d,%d,%d,%d,%d,%d,%llu\nframe,wall_ms\n"),
   Stats.fps,Stats.low1,Stats.low01,Stats.worst,Stats.spikes,OldW,OldH,Budget.tier+1,Budget.percent,Shadows.Requested()?1:0,SkyApplied?1:0,
   static_cast<unsigned long long>(FPlatformMemory::GetStats().PeakUsedPhysical));int32 Num=0;
  for(auto T:Stats.ms)CSV+=FString::Printf(TEXT("%d,%.5f\n"),++Num,T);
  auto Path=FPaths::ProjectSavedDir()/FString::Printf(TEXT("Harbor_%s_Q%d.csv"),*FDateTime::Now().ToString(TEXT("%Y%m%d_%H%M%S")),Budget.tier+1);
  bool Saved=FFileHelper::SaveStringToFile(CSV,*Path,FFileHelper::EEncodingOptions::ForceUTF8WithoutBOM);
  if(!Saved)Summary+=TEXT("    CSV write failed");
  Game.say(TCHAR_TO_UTF8(*Summary),10);
  UE_LOG(LogTemp,Display,TEXT("Harbor capture %s - %s"),*Summary,*Path);
 }
 hc::Synth Synth;
 int32 OldCards=0;
 TMap<FString,FString> Restore;
 TArray<FVector> Quads,Normals;
 TArray<FVector2D> UVs;
 TArray<FColor> Pigments;
 TArray<int32> Indices;
 TArray<FProcMeshTangent> Tangents;
 void StartTasks(const FString& Key,const hc::Asset& Item,bool Low){
  const FString Tag=Low?Key+TEXT("_low"):Key;
  Needed.Add(Tag);
  if(Tasks.Num()>=WorkerLimit||Tasks.Contains(Tag)||Prefetch.Contains(Tag))return;
  FString Filename=FPaths::ProjectContentDir()/TEXT("HarborData/Meshes.hcb");
  Tasks.Add(Tag,Async(EAsyncExecution::ThreadPool,[Filename,Item,Low,Table=&SkyData]()->TSharedPtr<FGeoHC>{
   TUniquePtr<FArchive> Reader(IFileManager::Get().CreateFileReader(*Filename));
   auto Data=MakeShared<FGeoHC>();
   if(!Reader||!Data->Read(*Reader,Item,Low,*Table))return nullptr;
   return Data;
  }));
 }
 void Collect(){
  for(auto It=Tasks.CreateIterator();It;++It)if(It.Value().IsReady()){
   TSharedPtr<FGeoHC> Data=It.Value().Get();
   if(Data)Prefetch.Add(It.Key(),Data);
   It.RemoveCurrent();
  }
  Needed.Reset();
 }
 void Setup(int32 Level){
  Game.quality=Level;Budget.select(Level);Shadows.Select(Level==3);if(Fog)Fog->SetVolumetricFog(Level>=2);
  PC->ConsoleCommand(FString::Printf(TEXT("sg.ShadowQuality %d"),Level),false);
  PC->ConsoleCommand(FString::Printf(TEXT("sg.EffectsQuality %d"),Level),false);
  PC->ConsoleCommand(FString::Printf(TEXT("sg.PostProcessQuality %d"),Level),false);
  PC->ConsoleCommand(FString::Printf(TEXT("r.VolumetricFog %d"),Level>=2?1:0),false);
  PC->ConsoleCommand(FString::Printf(TEXT("r.ScreenPercentage %d"),Game.adaptive?Budget.percent:100),false);
 }
 void AddCard(hc::Pt Center,hc::Pt Side,double Bottom,double High,double U,double V,double W,double H){
  int32 Base=Quads.Num();
  for(int32 I=0;I<4;I++){
   bool Right=I==1||I==2,Top=I>=2;
   Quads.Add(loc(Center+Side*(Right?1.:-1.),Bottom+(Top?High:0)));
   Normals.Add(FVector::UpVector);Pigments.Add(FColor::White);
   UVs.Emplace((U+(Right?W:0))/2048.,(V+(Top?0:H))/1024.);
  }
  for(int32 I:{0,1,2,0,2,3})Indices.Add(Base+I);
 }
 void FlushCards(){
  if(!Cards)return;
  if(!Batch){Batch=NewPart<UProceduralMeshComponent>();Batch->SetCastShadow(false);Batch->SetCollisionEnabled(ECollisionEnabled::NoCollision);}
  if(!Quads.Num()){if(OldCards)Batch->ClearAllMeshSections();}
  else if(OldCards==Quads.Num())Batch->UpdateMeshSection(0,Quads,Normals,UVs,Pigments,Tangents);
  else{Batch->CreateMeshSection(0,Quads,Indices,Normals,UVs,Pigments,Tangents,false);Batch->SetMaterial(0,Cards);}
  OldCards=Quads.Num();
  Quads.Reset();Normals.Reset();Indices.Reset();UVs.Reset();Pigments.Reset();
 }
 hc::Navigator GPS;
 struct FBlockHC{hc::Pt Center;TArray<int32> Props;UProceduralMeshComponent* Mesh=nullptr;};
 TMap<int32,FBlockHC> Blocks;
 UPointLightComponent* Lamps[4]={};
 hc::Pt LastStreet{1.e7,1.e7};
 double LastLamp=-1;
 std::vector<hc::Prop> Scenery;
 void IndexStreets(){
  Scenery=hc::district(Game);
  GPS.build(Game.roads);
  for(int32 I=0;I<int32(Scenery.size());++I){
   const auto& P=Scenery[I];
   const int32 X=int32(std::floor(P.x/100)),Z=int32(std::floor(P.z/100));
   auto& Block=Blocks.FindOrAdd(X*10000+Z);
   Block.Center={X*100.+50.,Z*100.+50.};Block.Props.Add(I);
  }
  for(auto& L:Lamps){
   L=NewPart<UPointLightComponent>();L->SetCastShadows(false);L->SetVisibility(false);
   L->SetLightColor(FLinearColor(1,.63f,.31f));L->SetAttenuationRadius(1080.f);
  }
 }
 void Streets(){
  const auto Pos=Game.pos();
  if(Game.goal())GPS.route(Pos,Game.goal()->p);
  else GPS.path.clear();
  if(LastLamp<0||Game.clock-LastLamp>.3||Game.clock<LastLamp){
   LastLamp=Game.clock;double Night=Game.weather.night();
   int32 Ids[4]={-1,-1,-1,-1};double Dists[4]={65*65,65*65,65*65,65*65};
   if(Night>.01)for(int32 I=0;I<int32(Scenery.size());I++){
    const auto& P=Scenery[I];if(P.kind<7||P.kind>10)continue;
    double D=(hc::Pt{P.x,P.z}-Pos).sq();int32 Id=I;
    for(int K=0;K<4;K++)if(D<Dists[K]){Swap(D,Dists[K]);Swap(Id,Ids[K]);}
   }
   for(int K=0;K<4;K++){
    auto* L=Lamps[K];L->SetVisibility(Ids[K]>=0&&K<Game.quality+1);
    if(Ids[K]<0)continue;
    const auto& P=Scenery[Ids[K]];L->SetWorldLocation(loc({P.x,P.z},P.y+(P.kind==7?3.31:2.42)));
    L->SetCastShadows(K==0&&Game.quality==3);L->SetIntensity(float(850.*Night*(1.-Dists[K]/(65*65))));
   }
  }
  if((Pos-LastStreet).sq()<36)return;
  LastStreet=Pos;
  for(auto& Pair:Blocks){
   auto& Block=Pair.Value;
   double Dist=(Block.Center-Pos).sq();
   if(Block.Mesh){
    if(Dist>275*275){Block.Mesh->DestroyComponent();Block.Mesh=nullptr;}
    continue;
   }
   if(Dist>224*224)continue;
   FGeoHC Geo;
   for(int32 Id:Block.Props){
    hc::furniture(Scenery[Id],[&](hc::Point3 A,hc::Point3 B,hc::Point3 C,hc::Point3 D,uint32 Paint){
     int32 Base=Geo.V.Num();auto N=(B-A).cross(C-A);
     FColor Pigment=FLinearColor::FromSRGBColor(FColor(uint8(Paint>>16),uint8(Paint>>8),uint8(Paint))).ToFColor(false);
     bool Alloy=Paint==0x223540||Paint==0xc9904e;Pigment.A=Alloy?100:189;
     for(auto V:{A,B,C,D}){
      Geo.V.Add(loc({V.x,V.z},V.y));Geo.N.Add(FVector(N.z,N.x,N.y).GetSafeNormal());
      Geo.Colors.Add(Pigment);Geo.UV.Emplace(Alloy?.49:0.,0.);
     }
     for(int I:{0,2,1,0,3,2})Geo.I.Add(Base+I);
    });
   }
   Block.Mesh=NewPart<UProceduralMeshComponent>();
   Block.Mesh->SetCollisionEnabled(ECollisionEnabled::NoCollision);
   Block.Mesh->SetCanEverAffectNavigation(false);
   Block.Mesh->CreateMeshSection(0,Geo.V,Geo.I,Geo.N,Geo.UV,Geo.Colors,Geo.Tangents,false);
   Block.Mesh->SetMaterial(0,Mat);
  }
 }
 UDirectionalLightComponent* Sun=nullptr;
 UDirectionalLightComponent* Moon=nullptr;
 UExponentialHeightFogComponent* Fog=nullptr;
 USkyLightComponent* Sky=nullptr;
 USpotLightComponent* Lights[2]={};
 UPointLightComponent* Rear=nullptr;
 UMaterialInstanceDynamic* Pavement=nullptr;
 double LightingAt=-1,CameraRange=0,CameraFov=77;
 void Environment(){
  const auto& W=Game.weather;
  if(LightingAt<0||Game.clock>=LightingAt||Game.clock+1<LightingAt){
   LightingAt=Game.clock+.12;
   float Light=float(W.daylight()),Warm=float(FMath::Clamp(1.-W.elevation()/30.,0.,1.));
   Sun->SetWorldRotation(FRotator(-W.elevation(),W.hour*15.-300.,0));
   Sun->SetIntensity(10.f*Light*float(1.-.72*W.cloud));
   Sun->SetLightColor(FLinearColor(1,1-.28f*Warm,1-.52f*Warm));
   Moon->SetWorldRotation(FRotator(W.elevation()-13.,W.hour*15.-120.,0));
   Moon->SetIntensity(.58f*(1-Light));
   Sky->SetIntensity(.48f+Light*.82f);
   Fog->SetFogDensity(float(.013+W.mist*.068+W.rain*.022));
   Fog->SetStartDistance(float(4400.-W.mist*3600.));
   if(Pavement)Pavement->SetScalarParameterValue(TEXT("Wet"),float(W.water));
  }
  const bool Driving=Game.ride>=0;
  bool On=Driving&&(W.night()>.18||W.rain>.16||W.mist>.44);
  for(auto* L:Lights)L->SetVisibility(On);
  Rear->SetVisibility(Driving&&(On||Braking||Game.cars[Game.ride].speed<0));
  if(Driving){
   auto& C=Game.cars[Game.ride];auto& Body=Game.models[C.id];
   for(int J=0;J<2;J++)if(On){
    Lights[J]->SetWorldLocationAndRotation(loc(C.p+hc::forward(C.yaw)*(.51*Body.len)+hc::right(C.yaw)*((J?1:-1)*Body.width*.34),.79),FRotator(-7,FMath::RadiansToDegrees(C.yaw),0));
   }
   Rear->SetWorldLocation(loc(C.p-hc::forward(C.yaw)*(.56*Body.len),.64));
   Rear->SetLightColor(C.speed<0?FLinearColor(1,.93f,.78f):FLinearColor(1,.018f,.005f));
   Rear->SetIntensity(Braking?95.f:C.speed<0?72.f:18.f);
  }
  if(IsValid(Ambience))Ambience->SetVolumeMultiplier(float(.3*Game.cityGain*(Driving&&First?.54:1.)));
  if(IsValid(PlayerTone))PlayerTone->SetVolumeMultiplier(float(Game.audioGain));
 }
 bool Braking=false;
 UAudioComponent* Voices[4]={};
 int32 Sources[4]={-1,-1,-1,-1};
 double ListenAt=-1;
 void NearbySound(){
  if(Game.clock<ListenAt&&ListenAt-Game.clock<.15)return;
  ListenAt=Game.clock+.09;
  FVector Eye=Camera->GetActorLocation();
  hc::Pt Listener{Eye.Y*.01,Eye.X*.01};
  hc::Pt Velocity=Game.ride<0?hc::Pt{}:hc::forward(Game.player().yaw)*Game.cars[Game.ride].speed;
  int32 Ids[4]={-1,-1,-1,-1};
  double Best[4]={46*46,46*46,46*46,46*46};
  for(int32 J=0;J<int32(Game.cars.size());J++){
   const auto& C=Game.cars[J];if(C.cruise<=0||J==Game.ride)continue;
   double Dist=(C.p-Listener).sq();
   for(int32 Id:Sources)if(Id==J)Dist*=.85;
   int32 Id=J;
   for(int K=0;K<4;K++)if(Dist<Best[K]){Swap(Best[K],Dist);Swap(Ids[K],Id);}
  }
  for(int K=0;K<4;K++){
   auto* Voice=Voices[K];if(!IsValid(Voice))continue;
   int32 Id=Ids[K];
   if(Id<0||K>Game.quality){Voice->SetVolumeMultiplier(.0001f);Sources[K]=-1;continue;}
   auto& C=Game.cars[Id];auto D=C.p-Listener;double Dist=D.length();
   auto Relative=Velocity-hc::forward(C.yaw)*C.speed;
   bool Occluded=false;
   for(int J=1;J<9;J++)if(Game.wall(Listener+D*(J/9.),.05)){Occluded=true;break;}
   auto Mix=hc::Passing::mix(Dist,Relative.dot(D)/FMath::Max(.1,Dist),C.speed,Occluded,First&&Game.ride>=0);
   Voice->SetWorldLocation(loc(C.p,.75));Voice->SetLowPassFilterEnabled(true);
   Voice->SetLowPassFilterFrequency(float(Mix.filter));Voice->SetPitchMultiplier(float(Mix.rate));
   Voice->SetVolumeMultiplier(float(Game.cityGain*Mix.volume));
   if(!Voice->IsPlaying())Voice->Play(float(K)*1.37f);
   Sources[K]=Id;
  }
 }
 void PumpSound(){
  if(!IsValid(Wave)||!IsValid(PlayerTone))return;
  if(Wave->GetAvailableAudioByteCount()<2880){
   int16 Buffer[1440];Synth.render(Buffer,1440,Game.ride<0?0.:Game.cars[Game.ride].speed,Game.ride>=0,Game.wet,Game.weather.rain,Game.weather.wind,Game.transmission.rpm);
   Wave->QueueAudio(reinterpret_cast<const uint8*>(Buffer),sizeof(Buffer));
  }
 }

 void Start(UWorld* World){
  PC=World->GetFirstPlayerController();
  if(!PC){Error=TEXT("Local player required");return;}
  const FString Root=FPaths::ProjectContentDir()/TEXT("HarborData");
  FString Records;
  Pack.Reset(IFileManager::Get().CreateFileReader(*(Root/TEXT("Meshes.hcb"))));
  if(!Pack||!FFileHelper::LoadFileToString(Records,*(Root/TEXT("City.tsv")))||!Game.read(TCHAR_TO_UTF8(*Records))){
   Error=TEXT("Could not load Content/HarborData");return;
  }
  Planner.build(Game.assets);
  const uint64 MemoryGiB=FPlatformMemory::GetConstants().TotalPhysical/(1024ULL*1024ULL*1024ULL);
  if(MemoryGiB>0&&MemoryGiB<=8){WorkerLimit=1;CacheLimit=68;Game.quality=0;}
  else if(MemoryGiB<=16){WorkerLimit=2;CacheLimit=80;Game.quality=1;}
  else if(MemoryGiB>=32){CacheLimit=112;}
  for(int32 J=0;J<(int32)Game.assets.size();J++)ByName.Add(strHC(Game.assets[J].key),J);
  Host=World->SpawnActor<AActor>();Camera=World->SpawnActor<ACameraActor>();
  if(!Host||!Camera){Error=TEXT("World startup failed");return;}
  Host->SetActorHiddenInGame(false);
  PC->SetViewTarget(Camera);PC->SetInputMode(FInputModeGameOnly());
  Camera->GetCameraComponent()->bConstrainAspectRatio=false;
  Mat=LoadObject<UMaterialInterface>(nullptr,TEXT("/Game/Harbor/M_County.M_County"));
  if(!Mat){Error=TEXT("Material missing. Run Content/Python/init_unreal.py in the editor, then press Play.");return;}
  auto* Surface=LoadObject<UMaterialInterface>(nullptr,TEXT("/Game/Harbor/M_Tide27.M_Tide27"));
  if(Surface){
   const FString Path=Root/TEXT("Sky.hao");
   const int64 Length=IFileManager::Get().FileSize(*Path);
   TArray<uint8> Source;
   HasBake=Length>0 && Length<=16777216 && FFileHelper::LoadFileToArray(Source,*Path)
           && SkyData.open(Source.GetData(),Source.Num());
   if(!HasBake)UE_LOG(LogTemp,Warning,TEXT("Sky.hao missing or invalid. Baked AO disabled."));
  }else Surface=LoadObject<UMaterialInterface>(nullptr,TEXT("/Game/Harbor/M_Tide.M_Tide"));
  if(Surface){
   Pavement=UMaterialInstanceDynamic::Create(Surface,Host);
   if(Pavement)Mat=Pavement;
   else HasBake=false;
   SkyApplied=HasBake;
  }
  Cards=LoadObject<UMaterialInterface>(nullptr,TEXT("/Game/Harbor/M_Cards.M_Cards"));
  if(!Mat->IsRooted()){Mat->AddToRoot();RootMat=true;}
  if(Cards&&!Cards->IsRooted()){Cards->AddToRoot();RootCards=true;}
  for(const TCHAR* C:{TEXT("sg.ShadowQuality"),TEXT("sg.EffectsQuality"),TEXT("sg.PostProcessQuality"),TEXT("r.VolumetricFog"),TEXT("r.ScreenPercentage")})
   if(auto* Var=IConsoleManager::Get().FindConsoleVariable(C))Restore.Add(C,Var->GetString());
  if(Saves.Load(Game,0))Game.say("Autosave restored");
  Setup(Game.quality);First=Game.firstPerson;
  Wave=NewObject<USoundWaveProcedural>(Host);Wave->SetSampleRate(24000);Wave->NumChannels=1;
  Wave->Duration=INDEFINITELY_LOOPING_DURATION;Wave->bLooping=false;
  PlayerTone=NewPart<UAudioComponent>();PlayerTone->SetSound(Wave);PlayerTone->bAllowSpatialization=false;
  PumpSound();PlayerTone->Play();
  Sun=NewPart<UDirectionalLightComponent>();
  Sun->SetCastShadows(true);
  UE_LOG(LogTemp,Display,TEXT("Harbor lighting: RT capable=%d, shadow request=%d, AO records=%d"),
         Shadows.Available(),Shadows.Requested(),int32(SkyData.entries.size()));
  Sun->SetWorldRotation(FRotator(-23,-49,0));Sun->SetIntensity(7.5f);
  Sun->SetLightColor(FLinearColor(1,.76f,.52f));Sun->SetAtmosphereSunLight(true);
  NewPart<USkyAtmosphereComponent>();
  Moon=NewPart<UDirectionalLightComponent>();Moon->SetLightColor(FLinearColor(.34f,.53f,1.f));Moon->SetCastShadows(false);
  for(auto& L:Lights){
   L=NewPart<USpotLightComponent>();L->SetIntensity(23000.f);L->SetLightColor(FLinearColor(1,.94f,.81f));
   L->SetAttenuationRadius(4900.f);L->SetOuterConeAngle(24.f);L->SetInnerConeAngle(11.f);L->SetCastShadows(false);
  }
  Rear=NewPart<UPointLightComponent>();Rear->SetAttenuationRadius(360.f);Rear->SetCastShadows(false);
  Fog=NewPart<UExponentialHeightFogComponent>();
  Fog->SetFogDensity(.025f);Fog->SetStartDistance(4100);Fog->SetVolumetricFog(Game.quality>=2);
  Sky=NewPart<USkyLightComponent>();Sky->SetIntensity(1.35f);Sky->RecaptureSky();
  auto Loop=[&](const TCHAR* Path,float Gain)->UAudioComponent*{
   USoundWave* W=LoadObject<USoundWave>(nullptr,Path);
   return W?UGameplayStatics::SpawnSound2D(World,W,Gain,1,0,nullptr,false,false):nullptr;
  };
  Motor=Loop(TEXT("/Game/Harbor/EngineLoop.EngineLoop"),.001f);
  Ambience=Loop(TEXT("/Game/Harbor/City.City"),.30f);
  if(auto* Sample=LoadObject<USoundWave>(nullptr,TEXT("/Game/Harbor/EngineLoop.EngineLoop"))){
   for(auto& Voice:Voices){
    Voice=NewPart<UAudioComponent>();Voice->SetSound(Sample);
    Voice->bAllowSpatialization=true;Voice->bOverrideAttenuation=true;
    Voice->AttenuationOverrides.bSpatialize=true;
    Voice->AttenuationOverrides.bAttenuate=false;
    Voice->SetVolumeMultiplier(.0001f);
   }
  }
  IndexStreets();Ready=true;Update(0);
 }
 void Finish(){
  Shadows.Restore();
  Saves.Poll(Game,true);
  if(Ready){Saves.Write(Game,0);Saves.Poll(Game,true);}
  for(auto& Job:Tasks)Job.Value.Wait();
  for(auto& Pair:Restore)if(auto* Var=IConsoleManager::Get().FindConsoleVariable(*Pair.Key))Var->Set(*Pair.Value,ECVF_SetByConsole);
  for(auto* Voice:Voices)if(IsValid(Voice))Voice->Stop();
  if(IsValid(PlayerTone))PlayerTone->Stop();
  if(RootCards&&IsValid(Cards)&&Cards->IsRooted())Cards->RemoveFromRoot();
  if(IsValid(Motor))Motor->Stop();
  if(IsValid(Ambience))Ambience->Stop();
  if(RootMat&&IsValid(Mat)&&Mat->IsRooted())Mat->RemoveFromRoot();
 }
 void Show(const FString& Slot,const FString& Key,hc::Pt P={},double Yaw=0,double Height=0,bool Low=false,int32 Paint=0,const hc::Car* Damage=nullptr){
  Seen.Add(Slot);auto& D=Display.FindOrAdd(Slot);
  FString Desired=Low?Key+TEXT("_low"):Key;
  if(Paint)Desired+=FString::FromInt(Paint)+TEXT("coat");
  hc::ImpactZones Crush{};bool Dented=false;
  if(Damage)for(int i=0;i<4;i++){Crush[i]=Damage->crush[i]/10*10;Dented|=Crush[i]>0;Desired+=FString::Printf(TEXT("_%d"),Crush[i]);}
  if(D.Asset!=Desired){
   const int32* Id=ByName.Find(Key);if(!Id)return;
   TSharedPtr<FGeoHC> Mesh=Cache.FindRef(Key);
   if(!Mesh&&Prefetch.RemoveAndCopyValue(Desired,Mesh))Needed.Remove(Desired);
   if(!Mesh){
    Mesh=MakeShared<FGeoHC>();if(!Mesh->Read(*Pack,Game.assets[*Id],Low,SkyData))return;
    if(Key.StartsWith(TEXT("p"))||Key.StartsWith(TEXT("c"))){
     if(Cache.Num()>=CacheLimit){
      for(auto It=Cache.CreateIterator();It;++It)if(It.Key().StartsWith(TEXT("c"))){It.RemoveCurrent();break;}
     }
     Cache.Add(Key,Mesh);
    }
   }
   if(!D.Component){
    if(Pool.Num()){D.Component=Pool.Pop();D.Component->SetVisibility(true);}
    else D.Component=NewPart<UProceduralMeshComponent>();
    D.Component->SetCollisionEnabled(ECollisionEnabled::NoCollision);
    D.Component->SetCanEverAffectNavigation(false);
   }
   auto& M=*Mesh;
   TArray<FColor> Finish;
   if(Paint){
    static const FColor Coats[]={FColor(0,0,0),FColor(183,9,16),FColor(3,56,118),FColor(239,117,7),FColor(14,18,21),FColor(193,207,199)};
    Finish=M.Colors;
    for(int32 J=0;J<Finish.Num();++J)if(M.UV[J].X>.50){Finish[J]=Coats[Paint];Finish[J].A=54;}
   }
   if(Dented&&Damage){
    TArray<FVector> Deformed=M.V,Normals;Normals.SetNumZeroed(M.N.Num());
    const auto& Model=Game.models[Damage->id];
    for(FVector& V:Deformed){auto W=hc::deformCar(V.X,V.Y,V.Z,Model.len*100,Model.width*100,Crush);V=FVector(W[0],W[1],W[2]);}
    for(int32 i=0;i+2<M.I.Num();i+=3){
     int32 A=M.I[i],B=M.I[i+1],C=M.I[i+2];
     FVector N=FVector::CrossProduct(Deformed[B]-Deformed[A],Deformed[C]-Deformed[A]);
     if(FVector::DotProduct(N,M.N[A])<0)N=-N;
     Normals[A]+=N;Normals[B]+=N;Normals[C]+=N;
    }
    for(int32 i=0;i<Normals.Num();i++)Normals[i]=Normals[i].IsNearlyZero()?M.N[i]:Normals[i].GetSafeNormal();
    D.Component->CreateMeshSection(0,Deformed,M.I,Normals,M.UV,Paint?Finish:M.Colors,M.Tangents,false);
   }else if(D.Asset.StartsWith(TEXT("p"))&&Key.StartsWith(TEXT("p"))&&D.Asset.Left(3)==Key.Left(3))
    D.Component->UpdateMeshSection(0,M.V,M.N,M.UV,M.Colors,M.Tangents);
   else if(M.SkyUV.Num()){
    const TArray<FVector2D> Empty;
    D.Component->CreateMeshSection(0,M.V,M.I,M.N,M.UV,M.SkyUV,Empty,Empty,M.Colors,M.Tangents,false);
   }else D.Component->CreateMeshSection(0,M.V,M.I,M.N,M.UV,Paint?Finish:M.Colors,M.Tangents,false);
   D.Component->SetMaterial(0,Mat);D.Asset=Desired;
  }
  if(!D.Component->IsVisible())D.Component->SetVisibility(true);
  D.Component->SetWorldLocationAndRotation(loc(P,Height),FRotator(0,FMath::RadiansToDegrees(Yaw),0));
 }
 void DrawScene(){
  Streets();Environment();Collect();Seen.Reset();Show(TEXT("base"),TEXT("base"));
  auto Pos=Game.pos();hc::Person& Player=Game.player();
  const double Yaw=Player.yaw+Orbit;
  const hc::Pt Ahead=hc::forward(Yaw),Side=hc::right(Yaw);
  const double Range=Budget.tier==0?485.:Budget.tier==3?600.:535.;
  int32 Activated=0;
  const double Speed=Game.ride<0?0.:Game.cars[Game.ride].speed;
  Planner.prepare(Game.assets,Pos,hc::forward(Player.yaw),Speed,Range);
  for(auto Ticket:Planner.queue){
   const auto& A=Game.assets[Ticket.index];
   const double Dist=(A.center-Pos).sq();if(Dist>(Range+190)*(Range+190)&&
      (A.center-Pos-Planner.aim).sq()>(Range+90)*(Range+90))continue;
   FString Key=strHC(A.key);
   const auto* Existing=Display.Find(Key);
   if(Existing&&Dist>(Range+110)*(Range+110))continue;
   const double Limit=(Existing&&Existing->Asset.EndsWith(TEXT("_low")))?390.:450.;
   const bool Low=Dist>Limit*Limit&&A.size>6000&&Budget.tier<3;
   FString Tag=Low?Key+TEXT("_low"):Key;
   if(Existing&&Existing->Asset==Tag){Seen.Add(Key);continue;}
   if(Dist>=295*295)StartTasks(Key,A,Low);
   if(!Existing&&Dist>Range*Range)continue;
   if(Existing)Seen.Add(Key);
   // Keep the old section visible until its replacement is ready. Only the
   // immediate starting set or a teleport can require a blocking read.
   if((!Existing&&Dist<295*295)||((Activated<2)&&Prefetch.Contains(Tag))){
    Show(Key,Key,{},0,0,Low);++Activated;
   }else Needed.Add(Tag);
  }
  for(auto It=Prefetch.CreateIterator();It;++It)if(!Needed.Contains(It.Key()))It.RemoveCurrent();
  for(int32 J=0;J<(int32)Game.cars.size();J++){
   const auto& Car=Game.cars[J];
   if((Car.p-Pos).sq()>155*155||(First&&J==Game.ride))continue;
   if(!hc::candidate(Car.p-Pos,Ahead,13,1.55))continue;
   Show(FString::Printf(TEXT("vehicle%d"),J),FString::Printf(TEXT("c%d"),Car.id),Car.p,Car.yaw,.105,false,Car.paint,&Car);
  }
  auto Human=[&](int32 Slot,int32 Style,const hc::Person& P){
   int32 Frame=P.moving?1+int32(P.phase*(Style<2?12:4))%(Style<2?12:4):0;
   Show(FString::Printf(TEXT("walker%d"),Slot),FString::Printf(TEXT("p%d_%d"),Style,Frame),P.p,P.yaw,.13);
  };
  for(int32 J=0;J<2;J++)if(!((J==Game.active&&(First||Game.ride>=0))||(Game.ride>=0&&Game.together)))
   Human(J,J,Game.heroes[J]);
  for(int32 J=0;J<(int32)Game.people.size();J++){
   auto& H=Game.people[J];auto Delta=H.p-Pos;
   if(Delta.sq()>=85*85||!hc::candidate(Delta,Ahead,11,1.55))continue;
   FString Slot=FString::FromInt(J);
   const double Threshold=(Budget.tier==0?50.:Budget.tier==1?61.:74.)-(Billboards.Contains(Slot)?6:0);
   if(Cards&&Budget.tier<3&&Delta.sq()>Threshold*Threshold){
    Billboards.Add(Slot);
    int32 View=(int32(std::round((std::atan2(-Delta.x,-Delta.z)-H.yaw)*.636619772))+4000)%4;
    int32 Frame=H.moving?1+int32(H.phase*4)%4:0;
    AddCard(H.p,Side*(32./56.),.13-7./56.,128./56.,(Frame*4+View)*64+1,(J%8)*128+1,62,126);
   }else{Billboards.Remove(Slot);Human(J+2,2+J%8,H);}
  }
  if(Cards){
   for(auto Station:Game.stations)if((Station-Pos).sq()<120*120)AddCard(Station,Side*2.2,5,.55,1410,33,508,62);
   if(auto* Goal=Game.goal())if((Goal->p-Pos).sq()<160*160)AddCard(Goal->p,Side*1.4,2.5,.35,1410,161,508,62);
  }
  FlushCards();
  for(auto It=Display.CreateIterator();It;++It)if(!Seen.Contains(It.Key())){
   if(auto* C=It.Value().Component){
    if(Pool.Num()<32){C->ClearAllMeshSections();C->SetVisibility(false);Pool.Add(C);}
    else C->DestroyComponent();
   }
   It.RemoveCurrent();
  }
  bool Driving=Game.ride>=0;double A=Player.yaw+Orbit;
  double Arm=0,Reach=(Driving?7.7:4.65)*Game.armScale;
  if(!First)for(double D=.2;D<=Reach;D+=.2){
   if(Game.wall(Pos-hc::forward(A)*D,.22))break;
   Arm=D;
  }
  double Height=Driving?1.42:1.69;
  // Retract immediately for walls. Expand gently after the obstacle clears.
  CameraRange=First?0.:FMath::Min(Arm,CameraRange+FrameDt*12.);
  Arm=CameraRange;
  double GoalFov=Game.cameraFov+(Driving?7.:0.)+(Driving&&!Game.reducedMotion?FMath::Min(9.,FMath::Abs(Speed)*.19):0.);
  CameraFov+=(GoalFov-CameraFov)*FMath::Min(1.,FrameDt*6.);
  if(Driving&&!First&&Arm<2.8){
   auto* CloseCar=Display.Find(FString::Printf(TEXT("vehicle%d"),Game.ride));
   if(CloseCar&&CloseCar->Component)CloseCar->Component->SetVisibility(false);
  }
  if(!First&&Arm<.67){
   auto* CloseBody=Display.Find(FString::Printf(TEXT("walker%d"),Game.active));
   if(CloseBody&&CloseBody->Component)CloseBody->Component->SetVisibility(false);
  }
  Camera->SetActorLocationAndRotation(loc(Pos-hc::forward(A)*Arm,Height+Arm*.318),
   FRotator(First?-3:-13,FMath::RadiansToDegrees(A),0));
  Camera->GetCameraComponent()->SetFieldOfView(float(CameraFov));
  NearbySound();
  if(IsValid(Motor)){
   Motor->SetVolumeMultiplier(Driving?float(Game.audioGain*.36):0.f);
   if(Driving)Motor->SetPitchMultiplier(.64f+float(Game.transmission.rpm)*.00022f);
  }
 }
 double FrameDt=.016;
 void Update(float Dt){
  FrameDt=FMath::Clamp(double(Dt),.001,.1);
  if(!Ready)return;
  Saves.Poll(Game);Saves.Seconds+=Dt;
  if(PC->WasInputKeyJustPressed(EKeys::F6)){Saves.Manual=3-Saves.Manual;Game.say("Manual slot "+std::to_string(Saves.Manual));}
  if(PC->WasInputKeyJustPressed(EKeys::F5))Saves.Write(Game,Saves.Manual);
  if(PC->WasInputKeyJustPressed(EKeys::F9)){
   if(Saves.Load(Game,Saves.Manual)){Setup(Game.quality);First=Game.firstPerson;Orbit=0;LastStreet={1e7,1e7};Game.say("Manual slot restored");}
   else Game.say("No readable save in this slot");
  }
  if(Saves.Seconds>60)Saves.Write(Game,0);
  if(!Phone.open && PC->WasInputKeyJustPressed(EKeys::F7)){
   if(!Shadows.Available())Game.say("RT shadows unavailable in this renderer");
   else if(Budget.tier==0)Game.say("Select graphics 2-4 for dynamic shadows");
   else if(!Shadows.Select(!Shadows.Requested()))Game.say("Renderer rejected shadow change");
   else Game.say(Shadows.Requested()?"Ray-traced sun shadows requested":"Shadow maps requested");
  }
  if(!Phone.open && PC->WasInputKeyJustPressed(EKeys::O)){
   if(!HasBake)Game.say("Baked occlusion data or material missing");
   else{
    SkyApplied=!SkyApplied;
    Pavement->SetScalarParameterValue(TEXT("SkyStrength"),SkyApplied?.48f:0.f);
    Game.say(SkyApplied?"Baked city occlusion on":"Baked city occlusion off");
   }
  }
  Measure();PumpSound();
  const FKey Levels[]={EKeys::One,EKeys::Two,EKeys::Three,EKeys::Four};
  for(int32 I=0;I<4;++I)if(PC->WasInputKeyJustPressed(Levels[I])){
   Setup(I);Game.say(std::string("Quality ")+std::to_string(I+1)+" / 4");
  }
  if(!Phone.open&&Game.adaptive&&Budget.update(Dt))PC->ConsoleCommand(FString::Printf(TEXT("r.ScreenPercentage %d"),Game.adaptive?Budget.percent:100),false);
  int32 W=0,H=0;PC->GetViewportSize(W,H);
  TSet<FString> Now;
  if(W!=OldW||H!=OldH){Pads=PadsHC(float(W),float(H));OldW=W;OldH=H;}
  for(int32 I=0;I<5;I++){
   float X=0,Y=0;bool Down=false;PC->GetInputTouchState(ETouchIndex::Type(I),X,Y,Down);
   if(!Down)continue;
   Touch=true;for(const auto& B:Pads)if(X>B.X&&Y>B.Y&&X<B.X+B.W&&Y<B.Y+B.H)Now.Add(B.Name);
  }
  auto Press=[&](FKey K,const TCHAR* Name){return PC->WasInputKeyJustPressed(K)||(Now.Contains(Name)&&!Held.Contains(Name));};
  auto Tap=[&](FKey Key){return PC->WasInputKeyJustPressed(Key);};
  if(Tap(EKeys::Tab)||Tap(EKeys::Gamepad_Special_Right)||Press(EKeys::P,TEXT("PHONE"))){Phone.open=!Phone.open;Held=MoveTemp(Now);return;}
  if(Phone.open){
   if(Tap(EKeys::Up)||Tap(EKeys::Gamepad_DPad_Up)||Press(EKeys::W,TEXT("GO")))Phone.move(-1);
   if(Tap(EKeys::Down)||Tap(EKeys::Gamepad_DPad_Down)||Press(EKeys::S,TEXT("REV")))Phone.move(1);
   if(Tap(EKeys::Enter)||Tap(EKeys::Gamepad_FaceButton_Bottom)||Press(EKeys::F,TEXT("USE"))){Phone.apply(Game);Saves.Seconds=61;}
   if(Tap(EKeys::Gamepad_FaceButton_Right))Phone.open=false;
   Held=MoveTemp(Now);return;
  }
  if(Press(EKeys::V,TEXT("VIEW"))||Tap(EKeys::Gamepad_RightThumbstick))First=Game.firstPerson=!First;
  if(Press(EKeys::E,TEXT("CAR"))||Tap(EKeys::Gamepad_FaceButton_Top))Game.enter();
  if(Press(EKeys::G,TEXT("TEAM"))||Tap(EKeys::Gamepad_DPad_Left))Game.party();
  if(Press(EKeys::Q,TEXT("SWAP"))||Tap(EKeys::Gamepad_DPad_Right))Game.swap();
  if(Press(EKeys::F,TEXT("USE"))||Tap(EKeys::Gamepad_FaceButton_Bottom)){
   int32 Photos=Game.ledger.photos;Game.interact();Saves.Seconds=61;
   if(Game.ledger.photos!=Photos)FScreenshotRequest::RequestScreenshot(false);
  }
  if(Press(EKeys::J,TEXT("JOB"))||Tap(EKeys::Gamepad_DPad_Up))Game.cycle();
  if(Tap(EKeys::M)||Tap(EKeys::Gamepad_Special_Left))Map=!Map;
  if(PC->WasInputKeyJustPressed(EKeys::T))Touch=!Touch;
  if(PC->WasInputKeyJustPressed(EKeys::R)){Game.weather.cycle();Game.say(Game.weather.label());}
  if(PC->WasInputKeyJustPressed(EKeys::Y))Game.weather.hour=std::fmod(Game.weather.hour+3.,24.);
  if(PC->WasInputKeyJustPressed(EKeys::U)){Game.weather.automatic=!Game.weather.automatic;Game.say(Game.weather.automatic?"Weather changes on":"Weather held");}
  if(PC->WasInputKeyJustPressed(EKeys::Z))Game.armScale=Game.armScale>1.25?.75:Game.armScale+.25;
  if(PC->WasInputKeyJustPressed(EKeys::H)){Game.reducedMotion=!Game.reducedMotion;Game.say(Game.reducedMotion?"Fixed driving FOV":"Speed-sensitive FOV");}
  if(PC->WasInputKeyJustPressed(EKeys::I))Game.cameraFov=Game.cameraFov>94?65:Game.cameraFov+5;
  if(PC->WasInputKeyJustPressed(EKeys::K)){Game.audioGain=Game.audioGain<.1?1.:Game.audioGain-.25;Game.say("Motor and weather "+std::to_string(int(Game.audioGain*100))+"%");}
  if(PC->WasInputKeyJustPressed(EKeys::L)){Game.cityGain=Game.cityGain<.1?1.:Game.cityGain-.25;Game.say("City volume "+std::to_string(int(Game.cityGain*100))+"%");}
  if(PC->WasInputKeyJustPressed(EKeys::N)){Game.adaptive=!Game.adaptive;PC->ConsoleCommand(TEXT("r.ScreenPercentage 100"),false);Budget.percent=100;Game.say(Game.adaptive?"Adaptive resolution":"Native resolution");}
  if(PC->WasInputKeyJustPressed(EKeys::C)&&Game.ride>=0){
   auto& Car=Game.cars[Game.ride];if(std::abs(Car.speed)<1)Car.id=(Car.id+1)%150;
  }
  float MouseX=0,MouseY=0;PC->GetInputMouseDelta(MouseX,MouseY);
  Orbit=PC->IsInputKeyDown(EKeys::RightMouseButton)?Orbit+MouseX*.009:Orbit*std::max(0.,1.-Dt*9.);
  hc::Input Control;
  Control.go=int(PC->IsInputKeyDown(EKeys::W)||Now.Contains(TEXT("GO")))-int(PC->IsInputKeyDown(EKeys::S)||Now.Contains(TEXT("REV")));
  Control.turn=int(PC->IsInputKeyDown(EKeys::D)||Now.Contains(TEXT(">")))-int(PC->IsInputKeyDown(EKeys::A)||Now.Contains(TEXT("<")));
  Control.boost=PC->IsInputKeyDown(EKeys::LeftShift)||PC->IsInputKeyDown(EKeys::SpaceBar);
  auto Axis=[&](FKey Key){
   double Raw=PC->GetInputAnalogKeyState(Key);
   return std::copysign(std::clamp((std::abs(Raw)-.16)/.84,0.,1.),Raw);
  };
  if(!Control.turn)Control.turn=Axis(EKeys::Gamepad_LeftX);
  if(!Control.go)Control.go=Game.ride>=0?Axis(EKeys::Gamepad_RightTriggerAxis)-Axis(EKeys::Gamepad_LeftTriggerAxis):Axis(EKeys::Gamepad_LeftY);
  Control.boost=Control.boost||PC->IsInputKeyDown(EKeys::Gamepad_FaceButton_Left);
  Braking=Control.boost||(Game.ride>=0&&Control.go*Game.cars[Game.ride].speed<0);
  Held=MoveTemp(Now);Carry+=FMath::Min(.15f,Dt);
  while(Carry>=1./60){Game.tick(Control,1./60);Carry-=1./60;}
  DrawScene();
 }
};
AHarborController::AHarborController(){bAutoManageActiveCameraTarget=false;bEnableTouchEvents=true;}
AHarborMode::AHarborMode(){
 PrimaryActorTick.bCanEverTick=true;PrimaryActorTick.bStartWithTickEnabled=true;
 PrimaryActorTick.TickGroup=TG_PostPhysics;
 PlayerControllerClass=AHarborController::StaticClass();DefaultPawnClass=nullptr;HUDClass=AHarborHUD::StaticClass();
}
void AHarborMode::StartPlay(){
 Super::StartPlay();SetActorTickEnabled(true);
 Run=new FHarborRuntime();Run->Start(GetWorld());
}
void AHarborMode::Tick(float DeltaSeconds){Super::Tick(DeltaSeconds);if(Run)Run->Update(DeltaSeconds);}
void AHarborMode::EndPlay(const EEndPlayReason::Type Reason){
 if(Run){Run->Finish();delete Run;Run=nullptr;}Super::EndPlay(Reason);
}

void AHarborHUD::DrawHUD(){
 Super::DrawHUD();
 auto* Mode=GetWorld()->GetAuthGameMode<AHarborMode>();
 if(!Canvas||!Mode||!Mode->Run)return;
 auto& R=*Mode->Run;
 const float W=Canvas->SizeX,H=Canvas->SizeY,S=FMath::Clamp(FMath::Min(W/1200.f,H/700.f),.53f,2.7f);
 auto Label=[&](FString Text,float X,float Y,FLinearColor Color,float Scale=1.f){
  DrawText(Text,Color,X,Y,GEngine->GetMediumFont(),Scale*S,false);
 };
 if(!R.Ready){Label(R.Error,20,H*.4f,Gold);return;}
 auto& G=R.Game;auto* Goal=G.goal();auto P=G.pos();const FLinearColor White=FLinearColor::White;
 DrawRect(Ink,24*S,24*S,480*S,112*S);
 DrawRect(Aqua,24*S,24*S,4*S,112*S);
 Label(TEXT("HARBOR  /  ")+strHC(G.names[G.active])+(G.together?TEXT("  +  CREW"):TEXT("  /  SOLO")),42*S,36*S,Aqua,1.07f);
 Label(G.job()?strHC(G.job()->name):TEXT("Free roam"),42*S,63*S,White,1.3f);
 if(Goal){
  Label(strHC(Goal->text).Left(65),42*S,94*S,Gold,.93f);
  const auto V=Goal->p-P;
  double A=G.player().yaw+R.Orbit;
  double Bearing=std::atan2(V.dot(hc::right(A)),V.dot(hc::forward(A)));
  FString Direction=std::abs(Bearing)<.17?TEXT("AHEAD"):Bearing>0?TEXT("RIGHT"):TEXT("LEFT");
  FString Nav=FString::Printf(TEXT("F  /  %d m    %s  %d deg"),int(V.length()),*Direction,int(std::abs(Bearing)*57.296));
  if(G.timeLeft>0)Nav+=FString::Printf(TEXT("    %ds"),int(G.timeLeft)+1);
  if(G.heat>0)Nav+=FString::Printf(TEXT("    SEARCH %ds"),int(G.heat)+1);
  Label(Nav,42*S,114*S,White,.87f);
  if(V.length()<420&&V.dot(hc::forward(A))>0){
   FVector Screen=Project(loc(Goal->p,3));
   if(Screen.X>0&&Screen.X<W&&Screen.Y>0&&Screen.Y<H){
    float X=Screen.X,Y=Screen.Y;
    DrawLine(X-11*S,Y-9*S,X,Y,Gold,4*S);DrawLine(X+11*S,Y-9*S,X,Y,Gold,4*S);
   }
  }
 }
 DrawRect(Ink,W-303*S,24*S,279*S,108*S);
 Label(FString::Printf(TEXT("$%d  %02d:%02d  %s"),G.cash,int(G.weather.hour),int(G.weather.hour*60)%60,*strHC(G.weather.label())),W-287*S,36*S,Aqua,1.15f);
 if(G.ride>=0){
  auto& Car=G.cars[G.ride];
  Label(FString::Printf(TEXT("G%d   %d RPM   %d%% wear"),G.transmission.gear,int(G.transmission.rpm),int(Car.damage)),W-287*S,109*S,White,.87f);
  auto Heading=hc::forward(Car.yaw);
  auto Signal=hc::Signal::ahead(Car.p.x,Car.p.z,Heading.x,Heading.z,G.clock);
  if(Signal.present){
   DrawRect(Ink,W-303*S,136*S,279*S,32*S);
   Label(Signal.red?TEXT("RED   /   Stop at crossing"):TEXT("GREEN   /   Crossing ahead"),W-287*S,143*S,Signal.red?FLinearColor(1,.28f,.21f):Aqua);
  }
  Label(strHC(G.models[Car.id].name),W-287*S,61*S,White);
  Label(FString::Printf(TEXT("%d MPH      FUEL %d%%"),int(std::abs(Car.speed)*2.237),int(Car.fuel)),W-287*S,83*S,Gold);
 }else Label(TEXT("E   /   Enter nearby vehicle"),W-287*S,72*S,White);
 if(G.weather.rain>.05&&!G.reducedMotion){
  const int Count=int((62+G.quality*65)*G.weather.rain);
  for(int I=0;I<Count;I++){
   float X=float(std::fmod(I*.61803399+G.clock*G.weather.wind*.075,1.)*W);
   float Y=float(std::fmod(I*.37992+G.clock*(.86+.045*(I%9)),1.)*H);
   DrawLine(X,Y,X+3.f*float(G.weather.wind)*S,Y+S*(7+I%8),FLinearColor(.72f,.85f,.98f,.18f),1.f);
  }
 }
 if(G.toastTime>0){
  FString Line=strHC(G.toast);int32 Lines=FMath::Min(4,(Line.Len()+69)/70);
  DrawRect(Ink,W*.5f-294*S,H*.68f,588*S,(Lines*22+16)*S);
  for(int32 I=0;I<Lines;I++)Label(Line.Mid(70*I,70),W*.5f-280*S,H*.68f+(9+22*I)*S,White);
 }
 if(!R.Touch){
  DrawRect(Ink,0,H-39*S,W,39*S);
  Label(TEXT("WASD   Move     E   Car     F   Use     Q   Switch     G   Team     V   View     J   Jobs     M   Map     C   Model     Tab   Phone     Shift   Sprint / Brake"),23*S,H-28*S,White,.96f);
 }
 // North-up local radar or full county map. Clip road lines to the panel.
 float D=R.Map?FMath::Min(W*.85f,H*.83f):174*S;
 float X0=R.Map?(W-D)*.5f:24*S,Y0=R.Map?(H-D)*.5f:H-D-60*S;
 if(!R.Touch||R.Map){
  DrawRect(Ink,X0,Y0,D,D);
  hc::Pt Center=R.Map?hc::Pt{-4200,0}:P;
  double Span=R.Map?11800:370;
  auto XY=[&](hc::Pt Q){return FVector2D(X0+D*(.5+(Q.x-Center.x)/Span),Y0+D*(.5-(Q.z-Center.z)/Span));};
  if(!R.Map)G.refreshRadar();
  const int32 SegmentCount=R.Map?int32(G.roads.size()):int32(G.radar.size());
  auto Segment=[&](hc::Pt Start,hc::Pt End,FLinearColor Shade,float Thickness){
   auto A=XY(Start),B=XY(End);
   auto Dxy=B-A;
   double MinT=0,MaxT=1;
   auto Clip=[&](double O,double V,double Low,double High){
    if(FMath::Abs(V)<1.e-8)return O>=Low&&O<=High;
    double T0=(Low-O)/V,T1=(High-O)/V;
    MinT=FMath::Max(MinT,FMath::Min(T0,T1));MaxT=FMath::Min(MaxT,FMath::Max(T0,T1));return MinT<=MaxT;
   };
   if(!Clip(A.X,Dxy.X,X0,X0+D)||!Clip(A.Y,Dxy.Y,Y0,Y0+D))return;
   B=A+Dxy*MaxT;A+=Dxy*MinT;DrawLine(A.X,A.Y,B.X,B.Y,Shade,Thickness);
  };
  for(int32 Index=0;Index<SegmentCount;++Index){
   auto& Road=G.roads[R.Map?Index:G.radar[Index]];
   if(!R.Map&&Road.distanceSq(P)>Span*Span*.5)continue;
   Segment(Road.a,Road.b,FLinearColor(.22f,.34f,.42f),R.Map?1:2*S);
  }
  auto& Route=R.GPS.path;
  for(size_t J=1;J<Route.size();J++)Segment(Route[J-1],Route[J],Gold,3*S);
  auto Pin=[&](hc::Pt Q,FLinearColor Color,float Size){
   auto V=XY(Q);if(V.X<X0||V.Y<Y0||V.X>X0+D||V.Y>Y0+D)return;
   DrawRect(Color,V.X-Size*.5,V.Y-Size*.5,Size,Size);
  };
  for(auto Q:G.stations)Pin(Q,Aqua,6*S);
  for(int J=0;J<12;++J)if(!(G.ledger.found&(1<<J)))Pin(G.cards[J],FLinearColor(1,.22,.68),6*S);
  if(Goal)Pin(Goal->p,Gold,10*S);
  Pin(P,White,7*S);
  auto A=XY(P),B=XY(P+hc::forward(G.player().yaw)*(Span*.04));
  DrawLine(A.X,A.Y,B.X,B.Y,White,2*S);
  Label(TEXT("N"),X0+8*S,Y0+6*S,Aqua);
  if(R.Map)Label(TEXT("GOLD   Route   GREEN   Fuel   PINK   Cards   M   Close"),X0+12*S,Y0+D-24*S,White);
 }
 if(G.ledger.cast>=0){
  const bool Bite=G.clock-G.ledger.cast>=1.6;
  DrawRect(Ink,W*.5f-135*S,H*.45f,270*S,48*S);
  Label(Bite?TEXT("BITE    /    USE NOW"):TEXT("WAIT FOR THE BITE"),W*.5f-116*S,H*.45f+10*S,Bite?Gold:White,1.25f);
 }
 if(R.Phone.open){
  float X=(W-510*S)*.5f,Y=(H-554*S)*.5f;
  DrawRect(FLinearColor(.004f,.009f,.015f,.65f),0,0,W,H);
  DrawRect(FLinearColor(.012f,.025f,.037f,.99f),X,Y,510*S,554*S);
  auto& L=G.ledger;
  Label(TEXT("AFTER HOURS     /     ACCOUNT"),X+22*S,Y+21*S,Aqua,1.2f);
  Label(FString::Printf(TEXT("$%d     REP %d     JOBS %d     CARDS %d/12"),G.cash,L.reputation,L.deliveries,int(FMath::CountBits(uint64(L.found)))),X+22*S,Y+55*S,White);
  Label(FString::Printf(TEXT("Stock %d/%d    Unit $%d    Wages $%d"),L.stock,L.capacity(),L.price,L.wages),X+22*S,Y+82*S,Gold);
  for(int I=0;I<hc::Phone::rows;I++){
   bool Active=R.Phone.choice==I;
   if(Active)DrawRect(Aqua,X+12*S,Y+(110+I*32)*S,486*S,31*S);
   Label(strHC(hc::Phone::text(G,I)),X+24*S,Y+(115+I*32)*S,Active?Ink:White);
  }
  Label(TEXT("Up / down      Use to select      Phone to resume"),X+20*S,Y+514*S,Aqua,.91f);
 }
 if(R.Touch)for(const auto& B:PadsHC(W,H)){
  DrawRect(R.Held.Contains(B.Name)?Aqua:Ink,B.X,B.Y,B.W,B.H);
  Label(B.Name,B.X+B.W*.17f,B.Y+B.H*.37f,White);
 }
}
